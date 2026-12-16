/* 万象工坊工作台。页面运行在受限 iframe 里：不用本地存储和原生弹窗，数据只经 bridge 读写。 */
(() => {
	const bridge = window.AstrBotPluginView;
	const view = document.getElementById("view");
	const dialog = document.getElementById("dialog");
	const toasts = document.getElementById("toasts");
	const health = document.getElementById("health");

	const KINDS = { image: ["图片", "🖼"], video: ["视频", "🎬"], audio: ["音频", "🎵"], model3d: ["3D 模型", "🧊"] };
	const STATUS = {
		waiting: ["待确认", "warn"],
		submitting: ["提交中", "live"],
		running: ["生成中", "live"],
		succeeded: ["已完成", "ok"],
		failed: ["失败", "bad"],
		unknown: ["待核实", "warn"],
		delivery: ["结果待取回", "warn"],
		cancelled: ["已取消", ""],
		expired: ["已过期", ""],
	};
	const FILTERS = [
		["all", "全部", null],
		["active", "进行中", ["waiting", "submitting", "running"]],
		["done", "已完成", ["succeeded"]],
		["problem", "需处理", ["failed", "unknown", "delivery"]],
	];
	const AUTH = {
		default: "按协议默认",
		bearer: "Authorization: Bearer",
		"x-api-key": "x-api-key",
		"api-key": "api-key",
		"x-goog-api-key": "x-goog-api-key",
		"xi-api-key": "xi-api-key",
	};

	let data = null;
	let tab = "connections";
	let filter = "all";
	let signature = "";
	const previews = new Map();

	// ---- 基础 ----
	/** 只用 textContent 写入数据，任何来自供应商或聊天的文字都不会被当作 HTML。 */
	function h(tag, props, ...children) {
		const element = document.createElement(tag);
		for (const [key, value] of Object.entries(props || {})) {
			if (value === undefined || value === null || value === false) continue;
			if (key.startsWith("on")) element.addEventListener(key.slice(2), value);
			else if (key === "class") element.className = value;
			else element.setAttribute(key, value === true ? "" : value);
		}
		element.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
		return element;
	}
	const button = (label, onclick, kind = "", extra = {}) =>
		h("button", { type: "button", class: "btn " + kind, onclick, ...extra }, label);
	const pill = (label, tone = "") => h("span", { class: "pill " + tone }, label);

	function toast(message, bad) {
		const item = h("div", { class: "toast" + (bad ? " bad" : "") }, message);
		toasts.append(item);
		setTimeout(() => item.remove(), bad ? 6000 : 2800);
	}
	/** bridge 在不同版本上可能返回解包后的 data，也可能返回整个信封。 */
	function unwrap(result) {
		if (result && result.status === "error") throw new Error(result.message || "请求失败");
		return result && result.status === "ok" && "data" in result ? result.data : result;
	}
	const get = async (path, params) => unwrap(await bridge.apiGet(path, params));
	const post = async (path, body) => unwrap(await bridge.apiPost(path, body));
	async function act(control, work, success) {
		if (control) control.disabled = true;
		try {
			const result = await work();
			if (success) toast(typeof success === "function" ? success(result) : success);
			return true;
		} catch (error) {
			toast(error.message || "操作失败", true);
			return false;
		} finally {
			if (control) control.disabled = false;
			await refresh(true);
		}
	}

	function open(...content) {
		dialog.replaceChildren(h("div", { class: "sheet" }, ...content));
		if (!dialog.open) dialog.showModal();
	}
	const close = () => dialog.close();
	dialog.addEventListener("click", (event) => event.target === dialog && close());
	dialog.addEventListener("close", () => dialog.replaceChildren());

	function ask(title, message, label, work) {
		const go = button(label, async () => {
			go.disabled = true;
			close();
			await work();
		}, "primary");
		open(h("h2", {}, title), h("p", {}, message), h("footer", {}, button("返回", close, "quiet"), go));
	}

	// ---- 数据 ----
	async function refresh(force) {
		let next;
		try {
			next = await get("state");
		} catch (error) {
			if (!data) view.replaceChildren(h("div", { class: "banner" }, "读取失败：" + (error.message || "请刷新页面重试")));
			return;
		}
		const nextSignature = JSON.stringify(next);
		if (!force && nextSignature === signature) return;
		signature = nextSignature;
		data = { connections: [], capabilities: [], jobs: [], providers: [], defaults: {}, ...next };
		render();
	}

	const providerOf = (id) => data.providers.find((p) => p.provider === id) || { label: id, baseUrl: "" };
	const capabilitiesOf = (connection) => data.capabilities.filter((c) => c.provider === connection.provider);
	const blocked = (c, id) => c.disabled.includes(id) || c.unavailable.includes(id);

	// ---- 连接 ----
	const mappedId = (c, model) => (c.mappingEnabled && c.mappings?.find((m) => m.model === model)?.id) || "";

	/** 模型映射：默认收起；左边选内置模型，右边填供应商的完整模型 ID。 */
	function mappingEditor(existing, providerId) {
		let on = !!existing?.mappingEnabled;
		let pairs = (existing?.mappings || []).map((m) => ({ ...m }));
		const root = h("div", { class: "mapping" });
		const blank = () => ({ model: "", id: "" });
		function draw() {
			const models = [...new Set(data.capabilities.filter((c) => c.provider === providerId()).map((c) => c.model))];
			const taken = pairs.map((p) => p.model).filter(Boolean);
			const rows = pairs.map((pair, index) => {
				const select = h(
					"select",
					{ "aria-label": "内置模型", onchange: (e) => ((pair.model = e.target.value), draw()) },
					h("option", { value: "" }, "选择内置模型"),
					models.map((m) => h("option", { value: m, disabled: m !== pair.model && taken.includes(m) }, m)),
				);
				select.value = pair.model;
				const input = h("input", {
					type: "text",
					maxlength: 200,
					spellcheck: "false",
					autocomplete: "off",
					"aria-label": "供应商模型 ID",
					placeholder: "供应商模型 ID",
					value: pair.id,
					oninput: (e) => (pair.id = e.target.value),
				});
				return h("div", { class: "pair" }, select, input, button("×", () => (pairs.splice(index, 1), draw()), "quiet", { "aria-label": "删除这对映射" }));
			});
			const start = () => {
				if (!providerId()) return toast("请先选择接口协议", true);
				on = true;
				if (!pairs.length) pairs.push(blank());
				draw();
			};
			root.replaceChildren(
				h("div", { class: "mapping-head" }, h("span", {}, "模型映射"), button(on ? "关闭映射" : "开启映射", on ? () => ((on = false), draw()) : start, on ? "quiet" : "")),
				h("small", {}, "供应商的模型名和内置名称不一样时使用，一对一对应。"),
				...(on
					? [
							h("div", { class: "pair pair-title" }, h("span", {}, "内置模型"), h("span", {}, "供应商模型 ID"), h("span", {})),
							...rows,
							h("div", {}, button("添加一对", () => (pairs.push(blank()), draw()), "", { disabled: pairs.length >= models.length })),
						]
					: []),
			);
		}
		draw();
		return {
			element: root,
			/** 换了协议，内置模型清单跟着换，原来的行不再适用。 */
			reset() {
				pairs = on ? [blank()] : [];
				draw();
			},
			/** 关闭时只提交开关，已保存的映射行原样保留。 */
			value: () => (on ? { mappingEnabled: true, mappings: pairs.filter((p) => p.model || p.id.trim()) } : { mappingEnabled: false }),
		};
	}

	function connectionForm(existing) {
		let provider = existing ? existing.provider : "";
		const name = h("input", { type: "text", maxlength: 40, value: existing?.name, placeholder: "例如：公司中转" });
		const url = h("input", { type: "url", value: existing?.baseUrl, placeholder: "https://", inputmode: "url", spellcheck: "false" });
		const key = h("input", {
			type: "password",
			autocomplete: "off",
			placeholder: existing ? "留空则保持原密钥" : "粘贴密钥",
		});
		const auth = h("select", {}, Object.entries(AUTH).map(([value, label]) => h("option", { value }, label)));
		auth.value = existing?.auth || "default";
		const error = h("p", { class: "form-error", role: "alert" });
		const mapping = mappingEditor(existing, () => provider);

		const protocols = h(
			"fieldset",
			{ class: "protocols" },
			h("legend", {}, "接口协议"),
			data.providers.map((p) => {
				const count = data.capabilities.filter((c) => c.provider === p.provider).length;
				const item = h(
					"button",
					{ type: "button", class: "protocol", "aria-pressed": "false" },
					h("b", {}, p.label),
					h("small", {}, count + " 个模型"),
				);
				item.addEventListener("click", () => {
					const previous = providerOf(provider);
					if (!url.value || url.value === previous.baseUrl) url.value = p.baseUrl;
					if (!name.value || name.value === previous.label) name.value = p.label;
					if (provider !== p.provider) {
						provider = p.provider;
						mapping.reset();
					}
					for (const other of protocols.querySelectorAll(".protocol")) other.setAttribute("aria-pressed", "false");
					item.setAttribute("aria-pressed", "true");
				});
				return item;
			}),
		);

		const save = h("button", { type: "submit", class: "btn primary" }, existing ? "保存" : "添加连接");
		const form = h(
			"form",
			{ class: "sheet", novalidate: true },
			h("h2", {}, existing ? "编辑连接" : "添加供应商连接"),
			existing ? null : protocols,
			h("label", { class: "field" }, h("span", {}, "名称"), name, h("small", {}, "聊天里可以说“用某某连接画…”来指定它。")),
			h("label", { class: "field" }, h("span", {}, "接口地址"), url, h("small", {}, "官方地址或兼容同一协议的中转地址，必须是 HTTPS。")),
			h("label", { class: "field" }, h("span", {}, "API Key"), key, h("small", {}, "加密保存在服务器上，页面不会再读出来。")),
			mapping.element,
			h("details", {}, h("summary", {}, "高级：认证方式"), h("label", { class: "field" }, h("span", {}, "请求头"), auth)),
			error,
			h("footer", {}, button("取消", close, "quiet"), save),
		);
		form.addEventListener("submit", async (event) => {
			event.preventDefault();
			error.textContent = "";
			if (!provider) return void (error.textContent = "请先选择接口协议");
			const body = { name: name.value, baseUrl: url.value.trim(), auth: auth.value, apiKey: key.value, ...mapping.value() };
			save.disabled = true;
			try {
				if (existing) await post("connection/update", { ...body, id: existing.id });
				else await post("connection/add", { ...body, provider });
				key.value = "";
				close();
				toast(existing ? "已保存" : "连接已添加");
				await refresh(true);
			} catch (failure) {
				error.textContent = failure.message || "保存失败";
			} finally {
				save.disabled = false;
			}
		});
		dialog.replaceChildren(form);
		dialog.showModal();
	}

	function connectionCard(c) {
		const provider = providerOf(c.provider);
		const caps = capabilitiesOf(c);
		const enabled = caps.filter((x) => !blocked(c, x.id)).length;
		const checked = c.checkedAt
			? pill(c.listed.length ? "目录匹配 " + c.listed.length + " 个模型" : "地址可用，目录无匹配", c.listed.length ? "ok" : "warn")
			: pill("未检测");
		return h(
			"article",
			{ class: "card conn" },
			h(
				"div",
				{ class: "conn-head" },
				h("span", { class: "avatar", "aria-hidden": "true" }, [...provider.label.replace(/^Google /, "")].slice(0, 2).join("")),
				h("div", { class: "ellipsis" }, h("h3", { class: "ellipsis" }, c.name), h("small", {}, provider.label)),
			),
			h(
				"dl",
				{ class: "meta" },
				h("dt", {}, "地址"),
				h("dd", {}, c.baseUrl),
				h("dt", {}, "密钥"),
				h("dd", {}, c.hint ? "···· " + c.hint : "已保存"),
				c.auth !== "default" ? [h("dt", {}, "认证"), h("dd", {}, AUTH[c.auth])] : null,
			),
			h("div", { class: "pills" }, pill("启用 " + enabled + "/" + caps.length), checked, c.mappingEnabled && c.mappings?.length ? pill("映射 " + c.mappings.length) : null, c.verified.length ? pill("生成过", "ok") : null),
			h(
				"div",
				{ class: "actions" },
				button("检测", (e) => act(e.currentTarget, () => post("connection/verify", { id: c.id }), (r) =>
					r.listed ? "检测通过，匹配 " + r.listed + " 个模型" : "地址和密钥可访问，目录里没有匹配的模型名"), "", { title: "只查询模型目录，不产生费用" }),
				button("编辑", () => connectionForm(c)),
				button("删除", () => ask("删除连接", "删除“" + c.name + "”和它保存的密钥？已完成的结果不受影响。", "删除", () =>
					act(null, () => post("connection/remove", { id: c.id }), "已删除")), "quiet danger"),
			),
		);
	}

	function connectionsView() {
		if (!data.connections.length) {
			return h(
				"section",
				{ class: "card empty" },
				h("h2", {}, "先接入一个供应商"),
				h("p", {}, "有了连接，聊天里就能开始创作。"),
				h(
					"ol",
					{ class: "steps" },
					h("li", {}, "选接口协议，填地址和 API Key"),
					h("li", {}, "在聊天里发 /工坊 加上你的描述"),
					h("li", {}, "看过确认单后发 /工坊 确认"),
				),
				button("添加连接", () => connectionForm(), "primary"),
			);
		}
		return h(
			"section",
			{},
			h("div", { class: "bar" }, h("p", {}, "同一个模型有多条连接时，默认用靠前的一条。"), button("添加连接", () => connectionForm(), "primary")),
			h("div", { class: "grid" }, data.connections.map(connectionCard)),
		);
	}

	// ---- 模型 ----
	function modelsView() {
		if (!data.connections.length) {
			return h("section", { class: "card empty" }, h("h2", {}, "还没有可用的模型"), h("p", {}, "添加供应商连接后，这里会列出它支持的模型。"), button("添加连接", () => connectionForm(), "primary"));
		}
		const groups = Object.entries(KINDS).map(([kind, [label, icon]]) => {
			const rows = data.connections.flatMap((c) =>
				capabilitiesOf(c)
					.filter((cap) => cap.kind === kind)
					.map((cap) => {
						const chosen = data.defaults[kind];
						const isDefault = chosen?.connectionId === c.id && chosen?.capability === cap.id;
						const enabled = !blocked(c, cap.id);
						return h(
							"div",
							{ class: "row" + (enabled ? "" : " off") },
							h(
								"div",
								{ class: "grow" },
								h("strong", { class: "ellipsis", title: cap.description }, cap.label),
								h("small", { class: "ellipsis" }, c.name + " · " + cap.model + (mappedId(c, cap.model) ? " → " + mappedId(c, cap.model) : "") + (c.unavailable.includes(cap.id) ? " · 上次调用无权限，重新打开可再试" : "")),
							),
							h("button", {
								type: "button",
								class: "star",
								"aria-pressed": String(isDefault),
								"aria-label": (isDefault ? "取消默认 " : "设为默认") + label,
								title: isDefault ? "默认" + label + "模型，点击取消" : "设为默认" + label + "模型",
								disabled: !enabled,
								onclick: (e) => act(e.currentTarget, () => post("default/set", { connectionId: c.id, capability: cap.id, selected: !isDefault })),
							}, isDefault ? "★" : "☆"),
							h("button", {
								type: "button",
								class: "switch",
								role: "switch",
								"aria-checked": String(enabled),
								"aria-label": "启用 " + cap.label,
								onclick: (e) => act(e.currentTarget, () => post("capability/toggle", { connectionId: c.id, capability: cap.id, enabled: !enabled })),
							}),
						);
					}),
			);
			return rows.length ? h("div", { class: "group" }, h("h2", {}, icon + " " + label), h("div", { class: "card rows" }, rows)) : null;
		});
		return h("section", {}, h("div", { class: "bar" }, h("p", {}, "关掉的模型不会被选用。★ 是没点名模型时的优先选择。")), groups);
	}

	// ---- 任务 ----
	const when = (ms) => new Date(ms).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });

	function preview(job, index) {
		const id = job.id + ":" + index;
		if (!previews.has(id)) {
			previews.set(id, get("job/preview", { id: job.id, index }).catch(() => (previews.delete(id), null)));
		}
		return previews.get(id);
	}
	function mediaElement(result) {
		if (result.mime.startsWith("video/")) return h("video", { src: result.url, controls: true, playsinline: true });
		if (result.mime.startsWith("audio/")) return h("audio", { src: result.url, controls: true });
		return h("img", { src: result.url, alt: "生成结果" });
	}
	const download = (job, index) => bridge.download("job/file", { id: job.id, index }, "wanxiang-" + job.id + "-" + (index + 1) + "." + job.files[index].path.split(".").pop())
		.catch((error) => toast(error.message || "下载失败", true));

	const size = (bytes) => (bytes < 1048576 ? Math.max(1, Math.round(bytes / 1024)) + " KB" : (bytes / 1048576).toFixed(1) + " MB");

	function jobDetail(job) {
		const media = h("div", { class: "media" });
		for (const [index, file] of job.files.entries()) {
			const slot = h("div", {});
			media.append(slot);
			if (/^(image|video|audio)\//.test(file.mime)) {
				preview(job, index).then((result) => slot.append(result ? mediaElement(result) : h("p", { class: "sub" }, "文件较大或已清理，请下载查看")));
			}
			media.append(button((job.files.length > 1 ? "下载第 " + (index + 1) + " 个" : "下载") + "（" + size(file.bytes) + "）", () => download(job, index)));
		}
		open(
			h("h2", {}, (KINDS[job.kind]?.[0] || "生成") + " #" + job.id),
			h("div", { class: "pills" }, pill(STATUS[job.status][0], STATUS[job.status][1]), pill(job.label), pill(job.connection), job.details.map(([k, v]) => pill(k + " " + v))),
			h("div", { class: "quote" }, job.prompt),
			job.sentPrompt && job.sentPrompt !== job.prompt ? h("details", {}, h("summary", {}, "实际发送的提示词"), h("div", { class: "quote" }, job.sentPrompt)) : null,
			job.reason ? h("p", { class: "reason" }, job.reason) : null,
			media,
			h("p", { class: "sub" }, (job.userName || job.userId) + " · " + when(job.created)),
			h(
				"footer",
				{},
				["running", "submitting"].includes(job.status) ? null : button("删除记录", () => ask("删除记录", "删除 #" + job.id + " 和已保存的结果文件？", "删除", () => act(null, () => post("job/delete", { id: job.id }), "已删除")), "quiet danger"),
				job.status === "delivery" ? button("重新下载", (e) => (close(), act(e.currentTarget, () => post("job/retry", { id: job.id }), "已重新下载")), "primary") : null,
				button("关闭", close),
			),
		);
	}

	function jobCard(job) {
		const [status, tone] = STATUS[job.status] || [job.status, ""];
		const icon = KINDS[job.kind]?.[1] || "✨";
		const thumb = h("button", { type: "button", class: "thumb", "aria-label": "查看 " + job.id, onclick: () => jobDetail(job) }, icon);
		const first = job.files[0];
		if (first?.mime.startsWith("image/")) {
			preview(job, 0).then((result) => result && thumb.replaceChildren(mediaElement(result)));
		}
		return h(
			"article",
			{ class: "card job" },
			thumb,
			h(
				"div",
				{ class: "job-body" },
				h("div", { class: "job-title" }, pill(status, tone), h("span", { class: "code" }, "#" + job.id)),
				h("p", { class: "prompt" }, job.prompt),
				job.reason && ["failed", "unknown", "delivery"].includes(job.status) ? h("p", { class: "reason prompt" }, job.reason) : null,
				h("p", { class: "sub" }, job.label + " · " + (job.userName || job.userId) + " · " + when(job.created)),
				h("div", { class: "actions" }, button("详情", () => jobDetail(job)), first ? button("下载", () => download(job, 0), "quiet") : null),
			),
		);
	}

	function jobsView() {
		const wanted = FILTERS.find((f) => f[0] === filter)[2];
		const jobs = data.jobs.filter((j) => !wanted || wanted.includes(j.status));
		return h(
			"section",
			{},
			h(
				"div",
				{ class: "bar" },
				h("div", { class: "chips" }, FILTERS.map(([id, label]) => h("button", { type: "button", class: "chip", "aria-pressed": String(filter === id), onclick: () => ((filter = id), render()) }, label))),
				h("p", {}, "最近 100 条，保留 30 天"),
			),
			jobs.length
				? h("div", { class: "grid" }, jobs.map(jobCard))
				: h("div", { class: "card empty" }, h("h2", {}, data.jobs.length ? "这一类暂时没有任务" : "还没有任务"), h("p", {}, "在聊天里发 /工坊 加上你的描述，开始第一次创作。")),
		);
	}

	// ---- 框架 ----
	function render() {
		const active = data.jobs.filter((j) => ["running", "submitting"].includes(j.status)).length;
		health.replaceChildren(
			data.engineError ? pill("引擎未运行", "bad") : pill("引擎正常" + (data.node ? " · Node " + data.node.replace(/^v/, "") : ""), "ok"),
			pill(data.access === "everyone" ? "所有人可生成" : "仅管理员可生成", data.access === "everyone" ? "warn" : ""),
		);
		const counts = { connections: data.connections.length, models: "", jobs: active ? active + " 进行中" : data.jobs.length };
		for (const node of document.querySelectorAll("[data-count]")) node.textContent = counts[node.dataset.count] || "";
		for (const node of document.querySelectorAll("[data-tab]")) node.setAttribute("aria-selected", String(node.dataset.tab === tab));
		if (data.engineError) return view.replaceChildren(h("div", { class: "banner" }, data.engineError));
		view.replaceChildren({ connections: connectionsView, models: modelsView, jobs: jobsView }[tab]());
	}
	for (const node of document.querySelectorAll("[data-tab]")) {
		node.addEventListener("click", () => {
			tab = node.dataset.tab;
			if (data) render();
		});
	}

	bridge.ready().then(async () => {
		await refresh(true);
		setInterval(() => {
			if (!dialog.open && !document.hidden) refresh(false);
		}, 5000);
	});
})();
