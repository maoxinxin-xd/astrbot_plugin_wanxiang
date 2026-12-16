import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/ajv/dist/compile/codegen/code.js
var require_code = __commonJS({
  "node_modules/ajv/dist/compile/codegen/code.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.regexpCode = exports.getEsmExportName = exports.getProperty = exports.safeStringify = exports.stringify = exports.strConcat = exports.addCodeArg = exports.str = exports._ = exports.nil = exports._Code = exports.Name = exports.IDENTIFIER = exports._CodeOrName = void 0;
    var _CodeOrName = class {
    };
    exports._CodeOrName = _CodeOrName;
    exports.IDENTIFIER = /^[a-z$_][a-z$_0-9]*$/i;
    var Name = class extends _CodeOrName {
      constructor(s) {
        super();
        if (!exports.IDENTIFIER.test(s))
          throw new Error("CodeGen: name must be a valid identifier");
        this.str = s;
      }
      toString() {
        return this.str;
      }
      emptyStr() {
        return false;
      }
      get names() {
        return { [this.str]: 1 };
      }
    };
    exports.Name = Name;
    var _Code = class extends _CodeOrName {
      constructor(code) {
        super();
        this._items = typeof code === "string" ? [code] : code;
      }
      toString() {
        return this.str;
      }
      emptyStr() {
        if (this._items.length > 1)
          return false;
        const item = this._items[0];
        return item === "" || item === '""';
      }
      get str() {
        var _a;
        return (_a = this._str) !== null && _a !== void 0 ? _a : this._str = this._items.reduce((s, c) => `${s}${c}`, "");
      }
      get names() {
        var _a;
        return (_a = this._names) !== null && _a !== void 0 ? _a : this._names = this._items.reduce((names, c) => {
          if (c instanceof Name)
            names[c.str] = (names[c.str] || 0) + 1;
          return names;
        }, {});
      }
    };
    exports._Code = _Code;
    exports.nil = new _Code("");
    function _(strs, ...args) {
      const code = [strs[0]];
      let i = 0;
      while (i < args.length) {
        addCodeArg(code, args[i]);
        code.push(strs[++i]);
      }
      return new _Code(code);
    }
    exports._ = _;
    var plus = new _Code("+");
    function str2(strs, ...args) {
      const expr = [safeStringify(strs[0])];
      let i = 0;
      while (i < args.length) {
        expr.push(plus);
        addCodeArg(expr, args[i]);
        expr.push(plus, safeStringify(strs[++i]));
      }
      optimize(expr);
      return new _Code(expr);
    }
    exports.str = str2;
    function addCodeArg(code, arg) {
      if (arg instanceof _Code)
        code.push(...arg._items);
      else if (arg instanceof Name)
        code.push(arg);
      else
        code.push(interpolate(arg));
    }
    exports.addCodeArg = addCodeArg;
    function optimize(expr) {
      let i = 1;
      while (i < expr.length - 1) {
        if (expr[i] === plus) {
          const res = mergeExprItems(expr[i - 1], expr[i + 1]);
          if (res !== void 0) {
            expr.splice(i - 1, 3, res);
            continue;
          }
          expr[i++] = "+";
        }
        i++;
      }
    }
    function mergeExprItems(a, b) {
      if (b === '""')
        return a;
      if (a === '""')
        return b;
      if (typeof a == "string") {
        if (b instanceof Name || a[a.length - 1] !== '"')
          return;
        if (typeof b != "string")
          return `${a.slice(0, -1)}${b}"`;
        if (b[0] === '"')
          return a.slice(0, -1) + b.slice(1);
        return;
      }
      if (typeof b == "string" && b[0] === '"' && !(a instanceof Name))
        return `"${a}${b.slice(1)}`;
      return;
    }
    function strConcat(c1, c2) {
      return c2.emptyStr() ? c1 : c1.emptyStr() ? c2 : str2`${c1}${c2}`;
    }
    exports.strConcat = strConcat;
    function interpolate(x) {
      return typeof x == "number" || typeof x == "boolean" || x === null ? x : safeStringify(Array.isArray(x) ? x.join(",") : x);
    }
    function stringify(x) {
      return new _Code(safeStringify(x));
    }
    exports.stringify = stringify;
    function safeStringify(x) {
      return JSON.stringify(x).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
    }
    exports.safeStringify = safeStringify;
    function getProperty(key) {
      return typeof key == "string" && exports.IDENTIFIER.test(key) ? new _Code(`.${key}`) : _`[${key}]`;
    }
    exports.getProperty = getProperty;
    function getEsmExportName(key) {
      if (typeof key == "string" && exports.IDENTIFIER.test(key)) {
        return new _Code(`${key}`);
      }
      throw new Error(`CodeGen: invalid export name: ${key}, use explicit $id name mapping`);
    }
    exports.getEsmExportName = getEsmExportName;
    function regexpCode(rx) {
      return new _Code(rx.toString());
    }
    exports.regexpCode = regexpCode;
  }
});

// node_modules/ajv/dist/compile/codegen/scope.js
var require_scope = __commonJS({
  "node_modules/ajv/dist/compile/codegen/scope.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.ValueScope = exports.ValueScopeName = exports.Scope = exports.varKinds = exports.UsedValueState = void 0;
    var code_1 = require_code();
    var ValueError = class extends Error {
      constructor(name) {
        super(`CodeGen: "code" for ${name} not defined`);
        this.value = name.value;
      }
    };
    var UsedValueState;
    (function(UsedValueState2) {
      UsedValueState2[UsedValueState2["Started"] = 0] = "Started";
      UsedValueState2[UsedValueState2["Completed"] = 1] = "Completed";
    })(UsedValueState || (exports.UsedValueState = UsedValueState = {}));
    exports.varKinds = {
      const: new code_1.Name("const"),
      let: new code_1.Name("let"),
      var: new code_1.Name("var")
    };
    var Scope = class {
      constructor({ prefixes, parent } = {}) {
        this._names = {};
        this._prefixes = prefixes;
        this._parent = parent;
      }
      toName(nameOrPrefix) {
        return nameOrPrefix instanceof code_1.Name ? nameOrPrefix : this.name(nameOrPrefix);
      }
      name(prefix) {
        return new code_1.Name(this._newName(prefix));
      }
      _newName(prefix) {
        const ng = this._names[prefix] || this._nameGroup(prefix);
        return `${prefix}${ng.index++}`;
      }
      _nameGroup(prefix) {
        var _a, _b;
        if (((_b = (_a = this._parent) === null || _a === void 0 ? void 0 : _a._prefixes) === null || _b === void 0 ? void 0 : _b.has(prefix)) || this._prefixes && !this._prefixes.has(prefix)) {
          throw new Error(`CodeGen: prefix "${prefix}" is not allowed in this scope`);
        }
        return this._names[prefix] = { prefix, index: 0 };
      }
    };
    exports.Scope = Scope;
    var ValueScopeName = class extends code_1.Name {
      constructor(prefix, nameStr) {
        super(nameStr);
        this.prefix = prefix;
      }
      setValue(value2, { property, itemIndex }) {
        this.value = value2;
        this.scopePath = (0, code_1._)`.${new code_1.Name(property)}[${itemIndex}]`;
      }
    };
    exports.ValueScopeName = ValueScopeName;
    var line = (0, code_1._)`\n`;
    var ValueScope = class extends Scope {
      constructor(opts) {
        super(opts);
        this._values = {};
        this._scope = opts.scope;
        this.opts = { ...opts, _n: opts.lines ? line : code_1.nil };
      }
      get() {
        return this._scope;
      }
      name(prefix) {
        return new ValueScopeName(prefix, this._newName(prefix));
      }
      value(nameOrPrefix, value2) {
        var _a;
        if (value2.ref === void 0)
          throw new Error("CodeGen: ref must be passed in value");
        const name = this.toName(nameOrPrefix);
        const { prefix } = name;
        const valueKey = (_a = value2.key) !== null && _a !== void 0 ? _a : value2.ref;
        let vs = this._values[prefix];
        if (vs) {
          const _name = vs.get(valueKey);
          if (_name)
            return _name;
        } else {
          vs = this._values[prefix] = /* @__PURE__ */ new Map();
        }
        vs.set(valueKey, name);
        const s = this._scope[prefix] || (this._scope[prefix] = []);
        const itemIndex = s.length;
        s[itemIndex] = value2.ref;
        name.setValue(value2, { property: prefix, itemIndex });
        return name;
      }
      getValue(prefix, keyOrRef) {
        const vs = this._values[prefix];
        if (!vs)
          return;
        return vs.get(keyOrRef);
      }
      scopeRefs(scopeName, values = this._values) {
        return this._reduceValues(values, (name) => {
          if (name.scopePath === void 0)
            throw new Error(`CodeGen: name "${name}" has no value`);
          return (0, code_1._)`${scopeName}${name.scopePath}`;
        });
      }
      scopeCode(values = this._values, usedValues, getCode) {
        return this._reduceValues(values, (name) => {
          if (name.value === void 0)
            throw new Error(`CodeGen: name "${name}" has no value`);
          return name.value.code;
        }, usedValues, getCode);
      }
      _reduceValues(values, valueCode, usedValues = {}, getCode) {
        let code = code_1.nil;
        for (const prefix in values) {
          const vs = values[prefix];
          if (!vs)
            continue;
          const nameSet = usedValues[prefix] = usedValues[prefix] || /* @__PURE__ */ new Map();
          vs.forEach((name) => {
            if (nameSet.has(name))
              return;
            nameSet.set(name, UsedValueState.Started);
            let c = valueCode(name);
            if (c) {
              const def = this.opts.es5 ? exports.varKinds.var : exports.varKinds.const;
              code = (0, code_1._)`${code}${def} ${name} = ${c};${this.opts._n}`;
            } else if (c = getCode === null || getCode === void 0 ? void 0 : getCode(name)) {
              code = (0, code_1._)`${code}${c}${this.opts._n}`;
            } else {
              throw new ValueError(name);
            }
            nameSet.set(name, UsedValueState.Completed);
          });
        }
        return code;
      }
    };
    exports.ValueScope = ValueScope;
  }
});

// node_modules/ajv/dist/compile/codegen/index.js
var require_codegen = __commonJS({
  "node_modules/ajv/dist/compile/codegen/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.or = exports.and = exports.not = exports.CodeGen = exports.operators = exports.varKinds = exports.ValueScopeName = exports.ValueScope = exports.Scope = exports.Name = exports.regexpCode = exports.stringify = exports.getProperty = exports.nil = exports.strConcat = exports.str = exports._ = void 0;
    var code_1 = require_code();
    var scope_1 = require_scope();
    var code_2 = require_code();
    Object.defineProperty(exports, "_", { enumerable: true, get: function() {
      return code_2._;
    } });
    Object.defineProperty(exports, "str", { enumerable: true, get: function() {
      return code_2.str;
    } });
    Object.defineProperty(exports, "strConcat", { enumerable: true, get: function() {
      return code_2.strConcat;
    } });
    Object.defineProperty(exports, "nil", { enumerable: true, get: function() {
      return code_2.nil;
    } });
    Object.defineProperty(exports, "getProperty", { enumerable: true, get: function() {
      return code_2.getProperty;
    } });
    Object.defineProperty(exports, "stringify", { enumerable: true, get: function() {
      return code_2.stringify;
    } });
    Object.defineProperty(exports, "regexpCode", { enumerable: true, get: function() {
      return code_2.regexpCode;
    } });
    Object.defineProperty(exports, "Name", { enumerable: true, get: function() {
      return code_2.Name;
    } });
    var scope_2 = require_scope();
    Object.defineProperty(exports, "Scope", { enumerable: true, get: function() {
      return scope_2.Scope;
    } });
    Object.defineProperty(exports, "ValueScope", { enumerable: true, get: function() {
      return scope_2.ValueScope;
    } });
    Object.defineProperty(exports, "ValueScopeName", { enumerable: true, get: function() {
      return scope_2.ValueScopeName;
    } });
    Object.defineProperty(exports, "varKinds", { enumerable: true, get: function() {
      return scope_2.varKinds;
    } });
    exports.operators = {
      GT: new code_1._Code(">"),
      GTE: new code_1._Code(">="),
      LT: new code_1._Code("<"),
      LTE: new code_1._Code("<="),
      EQ: new code_1._Code("==="),
      NEQ: new code_1._Code("!=="),
      NOT: new code_1._Code("!"),
      OR: new code_1._Code("||"),
      AND: new code_1._Code("&&"),
      ADD: new code_1._Code("+")
    };
    var Node = class {
      optimizeNodes() {
        return this;
      }
      optimizeNames(_names, _constants) {
        return this;
      }
    };
    var Def = class extends Node {
      constructor(varKind, name, rhs) {
        super();
        this.varKind = varKind;
        this.name = name;
        this.rhs = rhs;
      }
      render({ es5, _n }) {
        const varKind = es5 ? scope_1.varKinds.var : this.varKind;
        const rhs = this.rhs === void 0 ? "" : ` = ${this.rhs}`;
        return `${varKind} ${this.name}${rhs};` + _n;
      }
      optimizeNames(names, constants) {
        if (!names[this.name.str])
          return;
        if (this.rhs)
          this.rhs = optimizeExpr(this.rhs, names, constants);
        return this;
      }
      get names() {
        return this.rhs instanceof code_1._CodeOrName ? this.rhs.names : {};
      }
    };
    var Assign = class extends Node {
      constructor(lhs, rhs, sideEffects) {
        super();
        this.lhs = lhs;
        this.rhs = rhs;
        this.sideEffects = sideEffects;
      }
      render({ _n }) {
        return `${this.lhs} = ${this.rhs};` + _n;
      }
      optimizeNames(names, constants) {
        if (this.lhs instanceof code_1.Name && !names[this.lhs.str] && !this.sideEffects)
          return;
        this.rhs = optimizeExpr(this.rhs, names, constants);
        return this;
      }
      get names() {
        const names = this.lhs instanceof code_1.Name ? {} : { ...this.lhs.names };
        return addExprNames(names, this.rhs);
      }
    };
    var AssignOp = class extends Assign {
      constructor(lhs, op, rhs, sideEffects) {
        super(lhs, rhs, sideEffects);
        this.op = op;
      }
      render({ _n }) {
        return `${this.lhs} ${this.op}= ${this.rhs};` + _n;
      }
    };
    var Label = class extends Node {
      constructor(label2) {
        super();
        this.label = label2;
        this.names = {};
      }
      render({ _n }) {
        return `${this.label}:` + _n;
      }
    };
    var Break = class extends Node {
      constructor(label2) {
        super();
        this.label = label2;
        this.names = {};
      }
      render({ _n }) {
        const label2 = this.label ? ` ${this.label}` : "";
        return `break${label2};` + _n;
      }
    };
    var Throw = class extends Node {
      constructor(error) {
        super();
        this.error = error;
      }
      render({ _n }) {
        return `throw ${this.error};` + _n;
      }
      get names() {
        return this.error.names;
      }
    };
    var AnyCode = class extends Node {
      constructor(code) {
        super();
        this.code = code;
      }
      render({ _n }) {
        return `${this.code};` + _n;
      }
      optimizeNodes() {
        return `${this.code}` ? this : void 0;
      }
      optimizeNames(names, constants) {
        this.code = optimizeExpr(this.code, names, constants);
        return this;
      }
      get names() {
        return this.code instanceof code_1._CodeOrName ? this.code.names : {};
      }
    };
    var ParentNode = class extends Node {
      constructor(nodes = []) {
        super();
        this.nodes = nodes;
      }
      render(opts) {
        return this.nodes.reduce((code, n) => code + n.render(opts), "");
      }
      optimizeNodes() {
        const { nodes } = this;
        let i = nodes.length;
        while (i--) {
          const n = nodes[i].optimizeNodes();
          if (Array.isArray(n))
            nodes.splice(i, 1, ...n);
          else if (n)
            nodes[i] = n;
          else
            nodes.splice(i, 1);
        }
        return nodes.length > 0 ? this : void 0;
      }
      optimizeNames(names, constants) {
        const { nodes } = this;
        let i = nodes.length;
        while (i--) {
          const n = nodes[i];
          if (n.optimizeNames(names, constants))
            continue;
          subtractNames(names, n.names);
          nodes.splice(i, 1);
        }
        return nodes.length > 0 ? this : void 0;
      }
      get names() {
        return this.nodes.reduce((names, n) => addNames(names, n.names), {});
      }
    };
    var BlockNode = class extends ParentNode {
      render(opts) {
        return "{" + opts._n + super.render(opts) + "}" + opts._n;
      }
    };
    var Root = class extends ParentNode {
    };
    var Else = class extends BlockNode {
    };
    Else.kind = "else";
    var If = class _If extends BlockNode {
      constructor(condition, nodes) {
        super(nodes);
        this.condition = condition;
      }
      render(opts) {
        let code = `if(${this.condition})` + super.render(opts);
        if (this.else)
          code += "else " + this.else.render(opts);
        return code;
      }
      optimizeNodes() {
        super.optimizeNodes();
        const cond = this.condition;
        if (cond === true)
          return this.nodes;
        let e = this.else;
        if (e) {
          const ns = e.optimizeNodes();
          e = this.else = Array.isArray(ns) ? new Else(ns) : ns;
        }
        if (e) {
          if (cond === false)
            return e instanceof _If ? e : e.nodes;
          if (this.nodes.length)
            return this;
          return new _If(not(cond), e instanceof _If ? [e] : e.nodes);
        }
        if (cond === false || !this.nodes.length)
          return void 0;
        return this;
      }
      optimizeNames(names, constants) {
        var _a;
        this.else = (_a = this.else) === null || _a === void 0 ? void 0 : _a.optimizeNames(names, constants);
        if (!(super.optimizeNames(names, constants) || this.else))
          return;
        this.condition = optimizeExpr(this.condition, names, constants);
        return this;
      }
      get names() {
        const names = super.names;
        addExprNames(names, this.condition);
        if (this.else)
          addNames(names, this.else.names);
        return names;
      }
    };
    If.kind = "if";
    var For = class extends BlockNode {
    };
    For.kind = "for";
    var ForLoop = class extends For {
      constructor(iteration) {
        super();
        this.iteration = iteration;
      }
      render(opts) {
        return `for(${this.iteration})` + super.render(opts);
      }
      optimizeNames(names, constants) {
        if (!super.optimizeNames(names, constants))
          return;
        this.iteration = optimizeExpr(this.iteration, names, constants);
        return this;
      }
      get names() {
        return addNames(super.names, this.iteration.names);
      }
    };
    var ForRange = class extends For {
      constructor(varKind, name, from, to) {
        super();
        this.varKind = varKind;
        this.name = name;
        this.from = from;
        this.to = to;
      }
      render(opts) {
        const varKind = opts.es5 ? scope_1.varKinds.var : this.varKind;
        const { name, from, to } = this;
        return `for(${varKind} ${name}=${from}; ${name}<${to}; ${name}++)` + super.render(opts);
      }
      get names() {
        const names = addExprNames(super.names, this.from);
        return addExprNames(names, this.to);
      }
    };
    var ForIter = class extends For {
      constructor(loop, varKind, name, iterable) {
        super();
        this.loop = loop;
        this.varKind = varKind;
        this.name = name;
        this.iterable = iterable;
      }
      render(opts) {
        return `for(${this.varKind} ${this.name} ${this.loop} ${this.iterable})` + super.render(opts);
      }
      optimizeNames(names, constants) {
        if (!super.optimizeNames(names, constants))
          return;
        this.iterable = optimizeExpr(this.iterable, names, constants);
        return this;
      }
      get names() {
        return addNames(super.names, this.iterable.names);
      }
    };
    var Func = class extends BlockNode {
      constructor(name, args, async) {
        super();
        this.name = name;
        this.args = args;
        this.async = async;
      }
      render(opts) {
        const _async = this.async ? "async " : "";
        return `${_async}function ${this.name}(${this.args})` + super.render(opts);
      }
    };
    Func.kind = "func";
    var Return = class extends ParentNode {
      render(opts) {
        return "return " + super.render(opts);
      }
    };
    Return.kind = "return";
    var Try = class extends BlockNode {
      render(opts) {
        let code = "try" + super.render(opts);
        if (this.catch)
          code += this.catch.render(opts);
        if (this.finally)
          code += this.finally.render(opts);
        return code;
      }
      optimizeNodes() {
        var _a, _b;
        super.optimizeNodes();
        (_a = this.catch) === null || _a === void 0 ? void 0 : _a.optimizeNodes();
        (_b = this.finally) === null || _b === void 0 ? void 0 : _b.optimizeNodes();
        return this;
      }
      optimizeNames(names, constants) {
        var _a, _b;
        super.optimizeNames(names, constants);
        (_a = this.catch) === null || _a === void 0 ? void 0 : _a.optimizeNames(names, constants);
        (_b = this.finally) === null || _b === void 0 ? void 0 : _b.optimizeNames(names, constants);
        return this;
      }
      get names() {
        const names = super.names;
        if (this.catch)
          addNames(names, this.catch.names);
        if (this.finally)
          addNames(names, this.finally.names);
        return names;
      }
    };
    var Catch = class extends BlockNode {
      constructor(error) {
        super();
        this.error = error;
      }
      render(opts) {
        return `catch(${this.error})` + super.render(opts);
      }
    };
    Catch.kind = "catch";
    var Finally = class extends BlockNode {
      render(opts) {
        return "finally" + super.render(opts);
      }
    };
    Finally.kind = "finally";
    var CodeGen = class {
      constructor(extScope, opts = {}) {
        this._values = {};
        this._blockStarts = [];
        this._constants = {};
        this.opts = { ...opts, _n: opts.lines ? "\n" : "" };
        this._extScope = extScope;
        this._scope = new scope_1.Scope({ parent: extScope });
        this._nodes = [new Root()];
      }
      toString() {
        return this._root.render(this.opts);
      }
      // returns unique name in the internal scope
      name(prefix) {
        return this._scope.name(prefix);
      }
      // reserves unique name in the external scope
      scopeName(prefix) {
        return this._extScope.name(prefix);
      }
      // reserves unique name in the external scope and assigns value to it
      scopeValue(prefixOrName, value2) {
        const name = this._extScope.value(prefixOrName, value2);
        const vs = this._values[name.prefix] || (this._values[name.prefix] = /* @__PURE__ */ new Set());
        vs.add(name);
        return name;
      }
      getScopeValue(prefix, keyOrRef) {
        return this._extScope.getValue(prefix, keyOrRef);
      }
      // return code that assigns values in the external scope to the names that are used internally
      // (same names that were returned by gen.scopeName or gen.scopeValue)
      scopeRefs(scopeName) {
        return this._extScope.scopeRefs(scopeName, this._values);
      }
      scopeCode() {
        return this._extScope.scopeCode(this._values);
      }
      _def(varKind, nameOrPrefix, rhs, constant) {
        const name = this._scope.toName(nameOrPrefix);
        if (rhs !== void 0 && constant)
          this._constants[name.str] = rhs;
        this._leafNode(new Def(varKind, name, rhs));
        return name;
      }
      // `const` declaration (`var` in es5 mode)
      const(nameOrPrefix, rhs, _constant) {
        return this._def(scope_1.varKinds.const, nameOrPrefix, rhs, _constant);
      }
      // `let` declaration with optional assignment (`var` in es5 mode)
      let(nameOrPrefix, rhs, _constant) {
        return this._def(scope_1.varKinds.let, nameOrPrefix, rhs, _constant);
      }
      // `var` declaration with optional assignment
      var(nameOrPrefix, rhs, _constant) {
        return this._def(scope_1.varKinds.var, nameOrPrefix, rhs, _constant);
      }
      // assignment code
      assign(lhs, rhs, sideEffects) {
        return this._leafNode(new Assign(lhs, rhs, sideEffects));
      }
      // `+=` code
      add(lhs, rhs) {
        return this._leafNode(new AssignOp(lhs, exports.operators.ADD, rhs));
      }
      // appends passed SafeExpr to code or executes Block
      code(c) {
        if (typeof c == "function")
          c();
        else if (c !== code_1.nil)
          this._leafNode(new AnyCode(c));
        return this;
      }
      // returns code for object literal for the passed argument list of key-value pairs
      object(...keyValues) {
        const code = ["{"];
        for (const [key, value2] of keyValues) {
          if (code.length > 1)
            code.push(",");
          code.push(key);
          if (key !== value2 || this.opts.es5) {
            code.push(":");
            (0, code_1.addCodeArg)(code, value2);
          }
        }
        code.push("}");
        return new code_1._Code(code);
      }
      // `if` clause (or statement if `thenBody` and, optionally, `elseBody` are passed)
      if(condition, thenBody, elseBody) {
        this._blockNode(new If(condition));
        if (thenBody && elseBody) {
          this.code(thenBody).else().code(elseBody).endIf();
        } else if (thenBody) {
          this.code(thenBody).endIf();
        } else if (elseBody) {
          throw new Error('CodeGen: "else" body without "then" body');
        }
        return this;
      }
      // `else if` clause - invalid without `if` or after `else` clauses
      elseIf(condition) {
        return this._elseNode(new If(condition));
      }
      // `else` clause - only valid after `if` or `else if` clauses
      else() {
        return this._elseNode(new Else());
      }
      // end `if` statement (needed if gen.if was used only with condition)
      endIf() {
        return this._endBlockNode(If, Else);
      }
      _for(node, forBody) {
        this._blockNode(node);
        if (forBody)
          this.code(forBody).endFor();
        return this;
      }
      // a generic `for` clause (or statement if `forBody` is passed)
      for(iteration, forBody) {
        return this._for(new ForLoop(iteration), forBody);
      }
      // `for` statement for a range of values
      forRange(nameOrPrefix, from, to, forBody, varKind = this.opts.es5 ? scope_1.varKinds.var : scope_1.varKinds.let) {
        const name = this._scope.toName(nameOrPrefix);
        return this._for(new ForRange(varKind, name, from, to), () => forBody(name));
      }
      // `for-of` statement (in es5 mode replace with a normal for loop)
      forOf(nameOrPrefix, iterable, forBody, varKind = scope_1.varKinds.const) {
        const name = this._scope.toName(nameOrPrefix);
        if (this.opts.es5) {
          const arr = iterable instanceof code_1.Name ? iterable : this.var("_arr", iterable);
          return this.forRange("_i", 0, (0, code_1._)`${arr}.length`, (i) => {
            this.var(name, (0, code_1._)`${arr}[${i}]`);
            forBody(name);
          });
        }
        return this._for(new ForIter("of", varKind, name, iterable), () => forBody(name));
      }
      // `for-in` statement.
      // With option `ownProperties` replaced with a `for-of` loop for object keys
      forIn(nameOrPrefix, obj, forBody, varKind = this.opts.es5 ? scope_1.varKinds.var : scope_1.varKinds.const) {
        if (this.opts.ownProperties) {
          return this.forOf(nameOrPrefix, (0, code_1._)`Object.keys(${obj})`, forBody);
        }
        const name = this._scope.toName(nameOrPrefix);
        return this._for(new ForIter("in", varKind, name, obj), () => forBody(name));
      }
      // end `for` loop
      endFor() {
        return this._endBlockNode(For);
      }
      // `label` statement
      label(label2) {
        return this._leafNode(new Label(label2));
      }
      // `break` statement
      break(label2) {
        return this._leafNode(new Break(label2));
      }
      // `return` statement
      return(value2) {
        const node = new Return();
        this._blockNode(node);
        this.code(value2);
        if (node.nodes.length !== 1)
          throw new Error('CodeGen: "return" should have one node');
        return this._endBlockNode(Return);
      }
      // `try` statement
      try(tryBody, catchCode, finallyCode) {
        if (!catchCode && !finallyCode)
          throw new Error('CodeGen: "try" without "catch" and "finally"');
        const node = new Try();
        this._blockNode(node);
        this.code(tryBody);
        if (catchCode) {
          const error = this.name("e");
          this._currNode = node.catch = new Catch(error);
          catchCode(error);
        }
        if (finallyCode) {
          this._currNode = node.finally = new Finally();
          this.code(finallyCode);
        }
        return this._endBlockNode(Catch, Finally);
      }
      // `throw` statement
      throw(error) {
        return this._leafNode(new Throw(error));
      }
      // start self-balancing block
      block(body, nodeCount) {
        this._blockStarts.push(this._nodes.length);
        if (body)
          this.code(body).endBlock(nodeCount);
        return this;
      }
      // end the current self-balancing block
      endBlock(nodeCount) {
        const len = this._blockStarts.pop();
        if (len === void 0)
          throw new Error("CodeGen: not in self-balancing block");
        const toClose = this._nodes.length - len;
        if (toClose < 0 || nodeCount !== void 0 && toClose !== nodeCount) {
          throw new Error(`CodeGen: wrong number of nodes: ${toClose} vs ${nodeCount} expected`);
        }
        this._nodes.length = len;
        return this;
      }
      // `function` heading (or definition if funcBody is passed)
      func(name, args = code_1.nil, async, funcBody) {
        this._blockNode(new Func(name, args, async));
        if (funcBody)
          this.code(funcBody).endFunc();
        return this;
      }
      // end function definition
      endFunc() {
        return this._endBlockNode(Func);
      }
      optimize(n = 1) {
        while (n-- > 0) {
          this._root.optimizeNodes();
          this._root.optimizeNames(this._root.names, this._constants);
        }
      }
      _leafNode(node) {
        this._currNode.nodes.push(node);
        return this;
      }
      _blockNode(node) {
        this._currNode.nodes.push(node);
        this._nodes.push(node);
      }
      _endBlockNode(N1, N2) {
        const n = this._currNode;
        if (n instanceof N1 || N2 && n instanceof N2) {
          this._nodes.pop();
          return this;
        }
        throw new Error(`CodeGen: not in block "${N2 ? `${N1.kind}/${N2.kind}` : N1.kind}"`);
      }
      _elseNode(node) {
        const n = this._currNode;
        if (!(n instanceof If)) {
          throw new Error('CodeGen: "else" without "if"');
        }
        this._currNode = n.else = node;
        return this;
      }
      get _root() {
        return this._nodes[0];
      }
      get _currNode() {
        const ns = this._nodes;
        return ns[ns.length - 1];
      }
      set _currNode(node) {
        const ns = this._nodes;
        ns[ns.length - 1] = node;
      }
    };
    exports.CodeGen = CodeGen;
    function addNames(names, from) {
      for (const n in from)
        names[n] = (names[n] || 0) + (from[n] || 0);
      return names;
    }
    function addExprNames(names, from) {
      return from instanceof code_1._CodeOrName ? addNames(names, from.names) : names;
    }
    function optimizeExpr(expr, names, constants) {
      if (expr instanceof code_1.Name)
        return replaceName(expr);
      if (!canOptimize(expr))
        return expr;
      return new code_1._Code(expr._items.reduce((items, c) => {
        if (c instanceof code_1.Name)
          c = replaceName(c);
        if (c instanceof code_1._Code)
          items.push(...c._items);
        else
          items.push(c);
        return items;
      }, []));
      function replaceName(n) {
        const c = constants[n.str];
        if (c === void 0 || names[n.str] !== 1)
          return n;
        delete names[n.str];
        return c;
      }
      function canOptimize(e) {
        return e instanceof code_1._Code && e._items.some((c) => c instanceof code_1.Name && names[c.str] === 1 && constants[c.str] !== void 0);
      }
    }
    function subtractNames(names, from) {
      for (const n in from)
        names[n] = (names[n] || 0) - (from[n] || 0);
    }
    function not(x) {
      return typeof x == "boolean" || typeof x == "number" || x === null ? !x : (0, code_1._)`!${par(x)}`;
    }
    exports.not = not;
    var andCode = mappend(exports.operators.AND);
    function and(...args) {
      return args.reduce(andCode);
    }
    exports.and = and;
    var orCode = mappend(exports.operators.OR);
    function or(...args) {
      return args.reduce(orCode);
    }
    exports.or = or;
    function mappend(op) {
      return (x, y) => x === code_1.nil ? y : y === code_1.nil ? x : (0, code_1._)`${par(x)} ${op} ${par(y)}`;
    }
    function par(x) {
      return x instanceof code_1.Name ? x : (0, code_1._)`(${x})`;
    }
  }
});

// node_modules/ajv/dist/compile/util.js
var require_util = __commonJS({
  "node_modules/ajv/dist/compile/util.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.checkStrictMode = exports.getErrorPath = exports.Type = exports.useFunc = exports.setEvaluated = exports.evaluatedPropsToName = exports.mergeEvaluated = exports.eachItem = exports.unescapeJsonPointer = exports.escapeJsonPointer = exports.escapeFragment = exports.unescapeFragment = exports.schemaRefOrVal = exports.schemaHasRulesButRef = exports.schemaHasRules = exports.checkUnknownRules = exports.alwaysValidSchema = exports.toHash = void 0;
    var codegen_1 = require_codegen();
    var code_1 = require_code();
    function toHash(arr) {
      const hash = {};
      for (const item of arr)
        hash[item] = true;
      return hash;
    }
    exports.toHash = toHash;
    function alwaysValidSchema(it, schema) {
      if (typeof schema == "boolean")
        return schema;
      if (Object.keys(schema).length === 0)
        return true;
      checkUnknownRules(it, schema);
      return !schemaHasRules(schema, it.self.RULES.all);
    }
    exports.alwaysValidSchema = alwaysValidSchema;
    function checkUnknownRules(it, schema = it.schema) {
      const { opts, self } = it;
      if (!opts.strictSchema)
        return;
      if (typeof schema === "boolean")
        return;
      const rules = self.RULES.keywords;
      for (const key in schema) {
        if (!rules[key])
          checkStrictMode(it, `unknown keyword: "${key}"`);
      }
    }
    exports.checkUnknownRules = checkUnknownRules;
    function schemaHasRules(schema, rules) {
      if (typeof schema == "boolean")
        return !schema;
      for (const key in schema)
        if (rules[key])
          return true;
      return false;
    }
    exports.schemaHasRules = schemaHasRules;
    function schemaHasRulesButRef(schema, RULES) {
      if (typeof schema == "boolean")
        return !schema;
      for (const key in schema)
        if (key !== "$ref" && RULES.all[key])
          return true;
      return false;
    }
    exports.schemaHasRulesButRef = schemaHasRulesButRef;
    function schemaRefOrVal({ topSchemaRef, schemaPath }, schema, keyword, $data) {
      if (!$data) {
        if (typeof schema == "number" || typeof schema == "boolean")
          return schema;
        if (typeof schema == "string")
          return (0, codegen_1._)`${schema}`;
      }
      return (0, codegen_1._)`${topSchemaRef}${schemaPath}${(0, codegen_1.getProperty)(keyword)}`;
    }
    exports.schemaRefOrVal = schemaRefOrVal;
    function unescapeFragment(str2) {
      return unescapeJsonPointer(decodeURIComponent(str2));
    }
    exports.unescapeFragment = unescapeFragment;
    function escapeFragment(str2) {
      return encodeURIComponent(escapeJsonPointer(str2));
    }
    exports.escapeFragment = escapeFragment;
    function escapeJsonPointer(str2) {
      if (typeof str2 == "number")
        return `${str2}`;
      return str2.replace(/~/g, "~0").replace(/\//g, "~1");
    }
    exports.escapeJsonPointer = escapeJsonPointer;
    function unescapeJsonPointer(str2) {
      return str2.replace(/~1/g, "/").replace(/~0/g, "~");
    }
    exports.unescapeJsonPointer = unescapeJsonPointer;
    function eachItem(xs, f) {
      if (Array.isArray(xs)) {
        for (const x of xs)
          f(x);
      } else {
        f(xs);
      }
    }
    exports.eachItem = eachItem;
    function makeMergeEvaluated({ mergeNames, mergeToName, mergeValues, resultToName }) {
      return (gen, from, to, toName) => {
        const res = to === void 0 ? from : to instanceof codegen_1.Name ? (from instanceof codegen_1.Name ? mergeNames(gen, from, to) : mergeToName(gen, from, to), to) : from instanceof codegen_1.Name ? (mergeToName(gen, to, from), from) : mergeValues(from, to);
        return toName === codegen_1.Name && !(res instanceof codegen_1.Name) ? resultToName(gen, res) : res;
      };
    }
    exports.mergeEvaluated = {
      props: makeMergeEvaluated({
        mergeNames: (gen, from, to) => gen.if((0, codegen_1._)`${to} !== true && ${from} !== undefined`, () => {
          gen.if((0, codegen_1._)`${from} === true`, () => gen.assign(to, true), () => gen.assign(to, (0, codegen_1._)`${to} || {}`).code((0, codegen_1._)`Object.assign(${to}, ${from})`));
        }),
        mergeToName: (gen, from, to) => gen.if((0, codegen_1._)`${to} !== true`, () => {
          if (from === true) {
            gen.assign(to, true);
          } else {
            gen.assign(to, (0, codegen_1._)`${to} || {}`);
            setEvaluated(gen, to, from);
          }
        }),
        mergeValues: (from, to) => from === true ? true : { ...from, ...to },
        resultToName: evaluatedPropsToName
      }),
      items: makeMergeEvaluated({
        mergeNames: (gen, from, to) => gen.if((0, codegen_1._)`${to} !== true && ${from} !== undefined`, () => gen.assign(to, (0, codegen_1._)`${from} === true ? true : ${to} > ${from} ? ${to} : ${from}`)),
        mergeToName: (gen, from, to) => gen.if((0, codegen_1._)`${to} !== true`, () => gen.assign(to, from === true ? true : (0, codegen_1._)`${to} > ${from} ? ${to} : ${from}`)),
        mergeValues: (from, to) => from === true ? true : Math.max(from, to),
        resultToName: (gen, items) => gen.var("items", items)
      })
    };
    function evaluatedPropsToName(gen, ps) {
      if (ps === true)
        return gen.var("props", true);
      const props = gen.var("props", (0, codegen_1._)`{}`);
      if (ps !== void 0)
        setEvaluated(gen, props, ps);
      return props;
    }
    exports.evaluatedPropsToName = evaluatedPropsToName;
    function setEvaluated(gen, props, ps) {
      Object.keys(ps).forEach((p) => gen.assign((0, codegen_1._)`${props}${(0, codegen_1.getProperty)(p)}`, true));
    }
    exports.setEvaluated = setEvaluated;
    var snippets = {};
    function useFunc(gen, f) {
      return gen.scopeValue("func", {
        ref: f,
        code: snippets[f.code] || (snippets[f.code] = new code_1._Code(f.code))
      });
    }
    exports.useFunc = useFunc;
    var Type;
    (function(Type2) {
      Type2[Type2["Num"] = 0] = "Num";
      Type2[Type2["Str"] = 1] = "Str";
    })(Type || (exports.Type = Type = {}));
    function getErrorPath(dataProp, dataPropType, jsPropertySyntax) {
      if (dataProp instanceof codegen_1.Name) {
        const isNumber = dataPropType === Type.Num;
        return jsPropertySyntax ? isNumber ? (0, codegen_1._)`"[" + ${dataProp} + "]"` : (0, codegen_1._)`"['" + ${dataProp} + "']"` : isNumber ? (0, codegen_1._)`"/" + ${dataProp}` : (0, codegen_1._)`"/" + ${dataProp}.replace(/~/g, "~0").replace(/\\//g, "~1")`;
      }
      return jsPropertySyntax ? (0, codegen_1.getProperty)(dataProp).toString() : "/" + escapeJsonPointer(dataProp);
    }
    exports.getErrorPath = getErrorPath;
    function checkStrictMode(it, msg, mode = it.opts.strictSchema) {
      if (!mode)
        return;
      msg = `strict mode: ${msg}`;
      if (mode === true)
        throw new Error(msg);
      it.self.logger.warn(msg);
    }
    exports.checkStrictMode = checkStrictMode;
  }
});

// node_modules/ajv/dist/compile/names.js
var require_names = __commonJS({
  "node_modules/ajv/dist/compile/names.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var names = {
      // validation function arguments
      data: new codegen_1.Name("data"),
      // data passed to validation function
      // args passed from referencing schema
      valCxt: new codegen_1.Name("valCxt"),
      // validation/data context - should not be used directly, it is destructured to the names below
      instancePath: new codegen_1.Name("instancePath"),
      parentData: new codegen_1.Name("parentData"),
      parentDataProperty: new codegen_1.Name("parentDataProperty"),
      rootData: new codegen_1.Name("rootData"),
      // root data - same as the data passed to the first/top validation function
      dynamicAnchors: new codegen_1.Name("dynamicAnchors"),
      // used to support recursiveRef and dynamicRef
      // function scoped variables
      vErrors: new codegen_1.Name("vErrors"),
      // null or array of validation errors
      errors: new codegen_1.Name("errors"),
      // counter of validation errors
      this: new codegen_1.Name("this"),
      // "globals"
      self: new codegen_1.Name("self"),
      scope: new codegen_1.Name("scope"),
      // JTD serialize/parse name for JSON string and position
      json: new codegen_1.Name("json"),
      jsonPos: new codegen_1.Name("jsonPos"),
      jsonLen: new codegen_1.Name("jsonLen"),
      jsonPart: new codegen_1.Name("jsonPart")
    };
    exports.default = names;
  }
});

// node_modules/ajv/dist/compile/errors.js
var require_errors = __commonJS({
  "node_modules/ajv/dist/compile/errors.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.extendErrors = exports.resetErrorsCount = exports.reportExtraError = exports.reportError = exports.keyword$DataError = exports.keywordError = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var names_1 = require_names();
    exports.keywordError = {
      message: ({ keyword }) => (0, codegen_1.str)`must pass "${keyword}" keyword validation`
    };
    exports.keyword$DataError = {
      message: ({ keyword, schemaType }) => schemaType ? (0, codegen_1.str)`"${keyword}" keyword must be ${schemaType} ($data)` : (0, codegen_1.str)`"${keyword}" keyword is invalid ($data)`
    };
    function reportError(cxt, error = exports.keywordError, errorPaths, overrideAllErrors) {
      const { it } = cxt;
      const { gen, compositeRule, allErrors } = it;
      const errObj = errorObjectCode(cxt, error, errorPaths);
      if (overrideAllErrors !== null && overrideAllErrors !== void 0 ? overrideAllErrors : compositeRule || allErrors) {
        addError(gen, errObj);
      } else {
        returnErrors(it, (0, codegen_1._)`[${errObj}]`);
      }
    }
    exports.reportError = reportError;
    function reportExtraError(cxt, error = exports.keywordError, errorPaths) {
      const { it } = cxt;
      const { gen, compositeRule, allErrors } = it;
      const errObj = errorObjectCode(cxt, error, errorPaths);
      addError(gen, errObj);
      if (!(compositeRule || allErrors)) {
        returnErrors(it, names_1.default.vErrors);
      }
    }
    exports.reportExtraError = reportExtraError;
    function resetErrorsCount(gen, errsCount) {
      gen.assign(names_1.default.errors, errsCount);
      gen.if((0, codegen_1._)`${names_1.default.vErrors} !== null`, () => gen.if(errsCount, () => gen.assign((0, codegen_1._)`${names_1.default.vErrors}.length`, errsCount), () => gen.assign(names_1.default.vErrors, null)));
    }
    exports.resetErrorsCount = resetErrorsCount;
    function extendErrors({ gen, keyword, schemaValue, data, errsCount, it }) {
      if (errsCount === void 0)
        throw new Error("ajv implementation error");
      const err = gen.name("err");
      gen.forRange("i", errsCount, names_1.default.errors, (i) => {
        gen.const(err, (0, codegen_1._)`${names_1.default.vErrors}[${i}]`);
        gen.if((0, codegen_1._)`${err}.instancePath === undefined`, () => gen.assign((0, codegen_1._)`${err}.instancePath`, (0, codegen_1.strConcat)(names_1.default.instancePath, it.errorPath)));
        gen.assign((0, codegen_1._)`${err}.schemaPath`, (0, codegen_1.str)`${it.errSchemaPath}/${keyword}`);
        if (it.opts.verbose) {
          gen.assign((0, codegen_1._)`${err}.schema`, schemaValue);
          gen.assign((0, codegen_1._)`${err}.data`, data);
        }
      });
    }
    exports.extendErrors = extendErrors;
    function addError(gen, errObj) {
      const err = gen.const("err", errObj);
      gen.if((0, codegen_1._)`${names_1.default.vErrors} === null`, () => gen.assign(names_1.default.vErrors, (0, codegen_1._)`[${err}]`), (0, codegen_1._)`${names_1.default.vErrors}.push(${err})`);
      gen.code((0, codegen_1._)`${names_1.default.errors}++`);
    }
    function returnErrors(it, errs) {
      const { gen, validateName, schemaEnv } = it;
      if (schemaEnv.$async) {
        gen.throw((0, codegen_1._)`new ${it.ValidationError}(${errs})`);
      } else {
        gen.assign((0, codegen_1._)`${validateName}.errors`, errs);
        gen.return(false);
      }
    }
    var E = {
      keyword: new codegen_1.Name("keyword"),
      schemaPath: new codegen_1.Name("schemaPath"),
      // also used in JTD errors
      params: new codegen_1.Name("params"),
      propertyName: new codegen_1.Name("propertyName"),
      message: new codegen_1.Name("message"),
      schema: new codegen_1.Name("schema"),
      parentSchema: new codegen_1.Name("parentSchema")
    };
    function errorObjectCode(cxt, error, errorPaths) {
      const { createErrors } = cxt.it;
      if (createErrors === false)
        return (0, codegen_1._)`{}`;
      return errorObject(cxt, error, errorPaths);
    }
    function errorObject(cxt, error, errorPaths = {}) {
      const { gen, it } = cxt;
      const keyValues = [
        errorInstancePath(it, errorPaths),
        errorSchemaPath(cxt, errorPaths)
      ];
      extraErrorProps(cxt, error, keyValues);
      return gen.object(...keyValues);
    }
    function errorInstancePath({ errorPath }, { instancePath }) {
      const instPath = instancePath ? (0, codegen_1.str)`${errorPath}${(0, util_1.getErrorPath)(instancePath, util_1.Type.Str)}` : errorPath;
      return [names_1.default.instancePath, (0, codegen_1.strConcat)(names_1.default.instancePath, instPath)];
    }
    function errorSchemaPath({ keyword, it: { errSchemaPath } }, { schemaPath, parentSchema }) {
      let schPath = parentSchema ? errSchemaPath : (0, codegen_1.str)`${errSchemaPath}/${keyword}`;
      if (schemaPath) {
        schPath = (0, codegen_1.str)`${schPath}${(0, util_1.getErrorPath)(schemaPath, util_1.Type.Str)}`;
      }
      return [E.schemaPath, schPath];
    }
    function extraErrorProps(cxt, { params, message }, keyValues) {
      const { keyword, data, schemaValue, it } = cxt;
      const { opts, propertyName, topSchemaRef, schemaPath } = it;
      keyValues.push([E.keyword, keyword], [E.params, typeof params == "function" ? params(cxt) : params || (0, codegen_1._)`{}`]);
      if (opts.messages) {
        keyValues.push([E.message, typeof message == "function" ? message(cxt) : message]);
      }
      if (opts.verbose) {
        keyValues.push([E.schema, schemaValue], [E.parentSchema, (0, codegen_1._)`${topSchemaRef}${schemaPath}`], [names_1.default.data, data]);
      }
      if (propertyName)
        keyValues.push([E.propertyName, propertyName]);
    }
  }
});

// node_modules/ajv/dist/compile/validate/boolSchema.js
var require_boolSchema = __commonJS({
  "node_modules/ajv/dist/compile/validate/boolSchema.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.boolOrEmptySchema = exports.topBoolOrEmptySchema = void 0;
    var errors_1 = require_errors();
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var boolError = {
      message: "boolean schema is false"
    };
    function topBoolOrEmptySchema(it) {
      const { gen, schema, validateName } = it;
      if (schema === false) {
        falseSchemaError(it, false);
      } else if (typeof schema == "object" && schema.$async === true) {
        gen.return(names_1.default.data);
      } else {
        gen.assign((0, codegen_1._)`${validateName}.errors`, null);
        gen.return(true);
      }
    }
    exports.topBoolOrEmptySchema = topBoolOrEmptySchema;
    function boolOrEmptySchema(it, valid) {
      const { gen, schema } = it;
      if (schema === false) {
        gen.var(valid, false);
        falseSchemaError(it);
      } else {
        gen.var(valid, true);
      }
    }
    exports.boolOrEmptySchema = boolOrEmptySchema;
    function falseSchemaError(it, overrideAllErrors) {
      const { gen, data } = it;
      const cxt = {
        gen,
        keyword: "false schema",
        data,
        schema: false,
        schemaCode: false,
        schemaValue: false,
        params: {},
        it
      };
      (0, errors_1.reportError)(cxt, boolError, void 0, overrideAllErrors);
    }
  }
});

// node_modules/ajv/dist/compile/rules.js
var require_rules = __commonJS({
  "node_modules/ajv/dist/compile/rules.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.getRules = exports.isJSONType = void 0;
    var _jsonTypes = ["string", "number", "integer", "boolean", "null", "object", "array"];
    var jsonTypes = new Set(_jsonTypes);
    function isJSONType(x) {
      return typeof x == "string" && jsonTypes.has(x);
    }
    exports.isJSONType = isJSONType;
    function getRules() {
      const groups = {
        number: { type: "number", rules: [] },
        string: { type: "string", rules: [] },
        array: { type: "array", rules: [] },
        object: { type: "object", rules: [] }
      };
      return {
        types: { ...groups, integer: true, boolean: true, null: true },
        rules: [{ rules: [] }, groups.number, groups.string, groups.array, groups.object],
        post: { rules: [] },
        all: {},
        keywords: {}
      };
    }
    exports.getRules = getRules;
  }
});

// node_modules/ajv/dist/compile/validate/applicability.js
var require_applicability = __commonJS({
  "node_modules/ajv/dist/compile/validate/applicability.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.shouldUseRule = exports.shouldUseGroup = exports.schemaHasRulesForType = void 0;
    function schemaHasRulesForType({ schema, self }, type) {
      const group = self.RULES.types[type];
      return group && group !== true && shouldUseGroup(schema, group);
    }
    exports.schemaHasRulesForType = schemaHasRulesForType;
    function shouldUseGroup(schema, group) {
      return group.rules.some((rule) => shouldUseRule(schema, rule));
    }
    exports.shouldUseGroup = shouldUseGroup;
    function shouldUseRule(schema, rule) {
      var _a;
      return schema[rule.keyword] !== void 0 || ((_a = rule.definition.implements) === null || _a === void 0 ? void 0 : _a.some((kwd) => schema[kwd] !== void 0));
    }
    exports.shouldUseRule = shouldUseRule;
  }
});

// node_modules/ajv/dist/compile/validate/dataType.js
var require_dataType = __commonJS({
  "node_modules/ajv/dist/compile/validate/dataType.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.reportTypeError = exports.checkDataTypes = exports.checkDataType = exports.coerceAndCheckDataType = exports.getJSONTypes = exports.getSchemaTypes = exports.DataType = void 0;
    var rules_1 = require_rules();
    var applicability_1 = require_applicability();
    var errors_1 = require_errors();
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var DataType;
    (function(DataType2) {
      DataType2[DataType2["Correct"] = 0] = "Correct";
      DataType2[DataType2["Wrong"] = 1] = "Wrong";
    })(DataType || (exports.DataType = DataType = {}));
    function getSchemaTypes(schema) {
      const types = getJSONTypes(schema.type);
      const hasNull = types.includes("null");
      if (hasNull) {
        if (schema.nullable === false)
          throw new Error("type: null contradicts nullable: false");
      } else {
        if (!types.length && schema.nullable !== void 0) {
          throw new Error('"nullable" cannot be used without "type"');
        }
        if (schema.nullable === true)
          types.push("null");
      }
      return types;
    }
    exports.getSchemaTypes = getSchemaTypes;
    function getJSONTypes(ts) {
      const types = Array.isArray(ts) ? ts : ts ? [ts] : [];
      if (types.every(rules_1.isJSONType))
        return types;
      throw new Error("type must be JSONType or JSONType[]: " + types.join(","));
    }
    exports.getJSONTypes = getJSONTypes;
    function coerceAndCheckDataType(it, types) {
      const { gen, data, opts } = it;
      const coerceTo = coerceToTypes(types, opts.coerceTypes);
      const checkTypes = types.length > 0 && !(coerceTo.length === 0 && types.length === 1 && (0, applicability_1.schemaHasRulesForType)(it, types[0]));
      if (checkTypes) {
        const wrongType = checkDataTypes(types, data, opts.strictNumbers, DataType.Wrong);
        gen.if(wrongType, () => {
          if (coerceTo.length)
            coerceData(it, types, coerceTo);
          else
            reportTypeError(it);
        });
      }
      return checkTypes;
    }
    exports.coerceAndCheckDataType = coerceAndCheckDataType;
    var COERCIBLE = /* @__PURE__ */ new Set(["string", "number", "integer", "boolean", "null"]);
    function coerceToTypes(types, coerceTypes) {
      return coerceTypes ? types.filter((t) => COERCIBLE.has(t) || coerceTypes === "array" && t === "array") : [];
    }
    function coerceData(it, types, coerceTo) {
      const { gen, data, opts } = it;
      const dataType = gen.let("dataType", (0, codegen_1._)`typeof ${data}`);
      const coerced = gen.let("coerced", (0, codegen_1._)`undefined`);
      if (opts.coerceTypes === "array") {
        gen.if((0, codegen_1._)`${dataType} == 'object' && Array.isArray(${data}) && ${data}.length == 1`, () => gen.assign(data, (0, codegen_1._)`${data}[0]`).assign(dataType, (0, codegen_1._)`typeof ${data}`).if(checkDataTypes(types, data, opts.strictNumbers), () => gen.assign(coerced, data)));
      }
      gen.if((0, codegen_1._)`${coerced} !== undefined`);
      for (const t of coerceTo) {
        if (COERCIBLE.has(t) || t === "array" && opts.coerceTypes === "array") {
          coerceSpecificType(t);
        }
      }
      gen.else();
      reportTypeError(it);
      gen.endIf();
      gen.if((0, codegen_1._)`${coerced} !== undefined`, () => {
        gen.assign(data, coerced);
        assignParentData(it, coerced);
      });
      function coerceSpecificType(t) {
        switch (t) {
          case "string":
            gen.elseIf((0, codegen_1._)`${dataType} == "number" || ${dataType} == "boolean"`).assign(coerced, (0, codegen_1._)`"" + ${data}`).elseIf((0, codegen_1._)`${data} === null`).assign(coerced, (0, codegen_1._)`""`);
            return;
          case "number":
            gen.elseIf((0, codegen_1._)`${dataType} == "boolean" || ${data} === null
              || (${dataType} == "string" && ${data} && ${data} == +${data})`).assign(coerced, (0, codegen_1._)`+${data}`);
            return;
          case "integer":
            gen.elseIf((0, codegen_1._)`${dataType} === "boolean" || ${data} === null
              || (${dataType} === "string" && ${data} && ${data} == +${data} && !(${data} % 1))`).assign(coerced, (0, codegen_1._)`+${data}`);
            return;
          case "boolean":
            gen.elseIf((0, codegen_1._)`${data} === "false" || ${data} === 0 || ${data} === null`).assign(coerced, false).elseIf((0, codegen_1._)`${data} === "true" || ${data} === 1`).assign(coerced, true);
            return;
          case "null":
            gen.elseIf((0, codegen_1._)`${data} === "" || ${data} === 0 || ${data} === false`);
            gen.assign(coerced, null);
            return;
          case "array":
            gen.elseIf((0, codegen_1._)`${dataType} === "string" || ${dataType} === "number"
              || ${dataType} === "boolean" || ${data} === null`).assign(coerced, (0, codegen_1._)`[${data}]`);
        }
      }
    }
    function assignParentData({ gen, parentData, parentDataProperty }, expr) {
      gen.if((0, codegen_1._)`${parentData} !== undefined`, () => gen.assign((0, codegen_1._)`${parentData}[${parentDataProperty}]`, expr));
    }
    function checkDataType(dataType, data, strictNums, correct = DataType.Correct) {
      const EQ = correct === DataType.Correct ? codegen_1.operators.EQ : codegen_1.operators.NEQ;
      let cond;
      switch (dataType) {
        case "null":
          return (0, codegen_1._)`${data} ${EQ} null`;
        case "array":
          cond = (0, codegen_1._)`Array.isArray(${data})`;
          break;
        case "object":
          cond = (0, codegen_1._)`${data} && typeof ${data} == "object" && !Array.isArray(${data})`;
          break;
        case "integer":
          cond = numCond((0, codegen_1._)`!(${data} % 1) && !isNaN(${data})`);
          break;
        case "number":
          cond = numCond();
          break;
        default:
          return (0, codegen_1._)`typeof ${data} ${EQ} ${dataType}`;
      }
      return correct === DataType.Correct ? cond : (0, codegen_1.not)(cond);
      function numCond(_cond = codegen_1.nil) {
        return (0, codegen_1.and)((0, codegen_1._)`typeof ${data} == "number"`, _cond, strictNums ? (0, codegen_1._)`isFinite(${data})` : codegen_1.nil);
      }
    }
    exports.checkDataType = checkDataType;
    function checkDataTypes(dataTypes, data, strictNums, correct) {
      if (dataTypes.length === 1) {
        return checkDataType(dataTypes[0], data, strictNums, correct);
      }
      let cond;
      const types = (0, util_1.toHash)(dataTypes);
      if (types.array && types.object) {
        const notObj = (0, codegen_1._)`typeof ${data} != "object"`;
        cond = types.null ? notObj : (0, codegen_1._)`!${data} || ${notObj}`;
        delete types.null;
        delete types.array;
        delete types.object;
      } else {
        cond = codegen_1.nil;
      }
      if (types.number)
        delete types.integer;
      for (const t in types)
        cond = (0, codegen_1.and)(cond, checkDataType(t, data, strictNums, correct));
      return cond;
    }
    exports.checkDataTypes = checkDataTypes;
    var typeError = {
      message: ({ schema }) => `must be ${schema}`,
      params: ({ schema, schemaValue }) => typeof schema == "string" ? (0, codegen_1._)`{type: ${schema}}` : (0, codegen_1._)`{type: ${schemaValue}}`
    };
    function reportTypeError(it) {
      const cxt = getTypeErrorContext(it);
      (0, errors_1.reportError)(cxt, typeError);
    }
    exports.reportTypeError = reportTypeError;
    function getTypeErrorContext(it) {
      const { gen, data, schema } = it;
      const schemaCode = (0, util_1.schemaRefOrVal)(it, schema, "type");
      return {
        gen,
        keyword: "type",
        data,
        schema: schema.type,
        schemaCode,
        schemaValue: schemaCode,
        parentSchema: schema,
        params: {},
        it
      };
    }
  }
});

// node_modules/ajv/dist/compile/validate/defaults.js
var require_defaults = __commonJS({
  "node_modules/ajv/dist/compile/validate/defaults.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.assignDefaults = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    function assignDefaults(it, ty) {
      const { properties, items } = it.schema;
      if (ty === "object" && properties) {
        for (const key in properties) {
          assignDefault(it, key, properties[key].default);
        }
      } else if (ty === "array" && Array.isArray(items)) {
        items.forEach((sch, i) => assignDefault(it, i, sch.default));
      }
    }
    exports.assignDefaults = assignDefaults;
    function assignDefault(it, prop, defaultValue) {
      const { gen, compositeRule, data, opts } = it;
      if (defaultValue === void 0)
        return;
      const childData = (0, codegen_1._)`${data}${(0, codegen_1.getProperty)(prop)}`;
      if (compositeRule) {
        (0, util_1.checkStrictMode)(it, `default is ignored for: ${childData}`);
        return;
      }
      let condition = (0, codegen_1._)`${childData} === undefined`;
      if (opts.useDefaults === "empty") {
        condition = (0, codegen_1._)`${condition} || ${childData} === null || ${childData} === ""`;
      }
      gen.if(condition, (0, codegen_1._)`${childData} = ${(0, codegen_1.stringify)(defaultValue)}`);
    }
  }
});

// node_modules/ajv/dist/vocabularies/code.js
var require_code2 = __commonJS({
  "node_modules/ajv/dist/vocabularies/code.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.validateUnion = exports.validateArray = exports.usePattern = exports.callValidateCode = exports.schemaProperties = exports.allSchemaProperties = exports.noPropertyInData = exports.propertyInData = exports.isOwnProperty = exports.hasPropFunc = exports.reportMissingProp = exports.checkMissingProp = exports.checkReportMissingProp = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var names_1 = require_names();
    var util_2 = require_util();
    function checkReportMissingProp(cxt, prop) {
      const { gen, data, it } = cxt;
      gen.if(noPropertyInData(gen, data, prop, it.opts.ownProperties), () => {
        cxt.setParams({ missingProperty: (0, codegen_1._)`${prop}` }, true);
        cxt.error();
      });
    }
    exports.checkReportMissingProp = checkReportMissingProp;
    function checkMissingProp({ gen, data, it: { opts } }, properties, missing) {
      return (0, codegen_1.or)(...properties.map((prop) => (0, codegen_1.and)(noPropertyInData(gen, data, prop, opts.ownProperties), (0, codegen_1._)`${missing} = ${prop}`)));
    }
    exports.checkMissingProp = checkMissingProp;
    function reportMissingProp(cxt, missing) {
      cxt.setParams({ missingProperty: missing }, true);
      cxt.error();
    }
    exports.reportMissingProp = reportMissingProp;
    function hasPropFunc(gen) {
      return gen.scopeValue("func", {
        // eslint-disable-next-line @typescript-eslint/unbound-method
        ref: Object.prototype.hasOwnProperty,
        code: (0, codegen_1._)`Object.prototype.hasOwnProperty`
      });
    }
    exports.hasPropFunc = hasPropFunc;
    function isOwnProperty(gen, data, property) {
      return (0, codegen_1._)`${hasPropFunc(gen)}.call(${data}, ${property})`;
    }
    exports.isOwnProperty = isOwnProperty;
    function propertyInData(gen, data, property, ownProperties) {
      const cond = (0, codegen_1._)`${data}${(0, codegen_1.getProperty)(property)} !== undefined`;
      return ownProperties ? (0, codegen_1._)`${cond} && ${isOwnProperty(gen, data, property)}` : cond;
    }
    exports.propertyInData = propertyInData;
    function noPropertyInData(gen, data, property, ownProperties) {
      const cond = (0, codegen_1._)`${data}${(0, codegen_1.getProperty)(property)} === undefined`;
      return ownProperties ? (0, codegen_1.or)(cond, (0, codegen_1.not)(isOwnProperty(gen, data, property))) : cond;
    }
    exports.noPropertyInData = noPropertyInData;
    function allSchemaProperties(schemaMap) {
      return schemaMap ? Object.keys(schemaMap).filter((p) => p !== "__proto__") : [];
    }
    exports.allSchemaProperties = allSchemaProperties;
    function schemaProperties(it, schemaMap) {
      return allSchemaProperties(schemaMap).filter((p) => !(0, util_1.alwaysValidSchema)(it, schemaMap[p]));
    }
    exports.schemaProperties = schemaProperties;
    function callValidateCode({ schemaCode, data, it: { gen, topSchemaRef, schemaPath, errorPath }, it }, func, context, passSchema) {
      const dataAndSchema = passSchema ? (0, codegen_1._)`${schemaCode}, ${data}, ${topSchemaRef}${schemaPath}` : data;
      const valCxt = [
        [names_1.default.instancePath, (0, codegen_1.strConcat)(names_1.default.instancePath, errorPath)],
        [names_1.default.parentData, it.parentData],
        [names_1.default.parentDataProperty, it.parentDataProperty],
        [names_1.default.rootData, names_1.default.rootData]
      ];
      if (it.opts.dynamicRef)
        valCxt.push([names_1.default.dynamicAnchors, names_1.default.dynamicAnchors]);
      const args = (0, codegen_1._)`${dataAndSchema}, ${gen.object(...valCxt)}`;
      return context !== codegen_1.nil ? (0, codegen_1._)`${func}.call(${context}, ${args})` : (0, codegen_1._)`${func}(${args})`;
    }
    exports.callValidateCode = callValidateCode;
    var newRegExp = (0, codegen_1._)`new RegExp`;
    function usePattern({ gen, it: { opts } }, pattern) {
      const u = opts.unicodeRegExp ? "u" : "";
      const { regExp } = opts.code;
      const rx = regExp(pattern, u);
      return gen.scopeValue("pattern", {
        key: rx.toString(),
        ref: rx,
        code: (0, codegen_1._)`${regExp.code === "new RegExp" ? newRegExp : (0, util_2.useFunc)(gen, regExp)}(${pattern}, ${u})`
      });
    }
    exports.usePattern = usePattern;
    function validateArray(cxt) {
      const { gen, data, keyword, it } = cxt;
      const valid = gen.name("valid");
      if (it.allErrors) {
        const validArr = gen.let("valid", true);
        validateItems(() => gen.assign(validArr, false));
        return validArr;
      }
      gen.var(valid, true);
      validateItems(() => gen.break());
      return valid;
      function validateItems(notValid) {
        const len = gen.const("len", (0, codegen_1._)`${data}.length`);
        gen.forRange("i", 0, len, (i) => {
          cxt.subschema({
            keyword,
            dataProp: i,
            dataPropType: util_1.Type.Num
          }, valid);
          gen.if((0, codegen_1.not)(valid), notValid);
        });
      }
    }
    exports.validateArray = validateArray;
    function validateUnion(cxt) {
      const { gen, schema, keyword, it } = cxt;
      if (!Array.isArray(schema))
        throw new Error("ajv implementation error");
      const alwaysValid = schema.some((sch) => (0, util_1.alwaysValidSchema)(it, sch));
      if (alwaysValid && !it.opts.unevaluated)
        return;
      const valid = gen.let("valid", false);
      const schValid = gen.name("_valid");
      gen.block(() => schema.forEach((_sch, i) => {
        const schCxt = cxt.subschema({
          keyword,
          schemaProp: i,
          compositeRule: true
        }, schValid);
        gen.assign(valid, (0, codegen_1._)`${valid} || ${schValid}`);
        const merged = cxt.mergeValidEvaluated(schCxt, schValid);
        if (!merged)
          gen.if((0, codegen_1.not)(valid));
      }));
      cxt.result(valid, () => cxt.reset(), () => cxt.error(true));
    }
    exports.validateUnion = validateUnion;
  }
});

// node_modules/ajv/dist/compile/validate/keyword.js
var require_keyword = __commonJS({
  "node_modules/ajv/dist/compile/validate/keyword.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.validateKeywordUsage = exports.validSchemaType = exports.funcKeywordCode = exports.macroKeywordCode = void 0;
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var code_1 = require_code2();
    var errors_1 = require_errors();
    function macroKeywordCode(cxt, def) {
      const { gen, keyword, schema, parentSchema, it } = cxt;
      const macroSchema = def.macro.call(it.self, schema, parentSchema, it);
      const schemaRef = useKeyword(gen, keyword, macroSchema);
      if (it.opts.validateSchema !== false)
        it.self.validateSchema(macroSchema, true);
      const valid = gen.name("valid");
      cxt.subschema({
        schema: macroSchema,
        schemaPath: codegen_1.nil,
        errSchemaPath: `${it.errSchemaPath}/${keyword}`,
        topSchemaRef: schemaRef,
        compositeRule: true
      }, valid);
      cxt.pass(valid, () => cxt.error(true));
    }
    exports.macroKeywordCode = macroKeywordCode;
    function funcKeywordCode(cxt, def) {
      var _a;
      const { gen, keyword, schema, parentSchema, $data, it } = cxt;
      checkAsyncKeyword(it, def);
      const validate = !$data && def.compile ? def.compile.call(it.self, schema, parentSchema, it) : def.validate;
      const validateRef = useKeyword(gen, keyword, validate);
      const valid = gen.let("valid");
      cxt.block$data(valid, validateKeyword);
      cxt.ok((_a = def.valid) !== null && _a !== void 0 ? _a : valid);
      function validateKeyword() {
        if (def.errors === false) {
          assignValid();
          if (def.modifying)
            modifyData(cxt);
          reportErrs(() => cxt.error());
        } else {
          const ruleErrs = def.async ? validateAsync() : validateSync();
          if (def.modifying)
            modifyData(cxt);
          reportErrs(() => addErrs(cxt, ruleErrs));
        }
      }
      function validateAsync() {
        const ruleErrs = gen.let("ruleErrs", null);
        gen.try(() => assignValid((0, codegen_1._)`await `), (e) => gen.assign(valid, false).if((0, codegen_1._)`${e} instanceof ${it.ValidationError}`, () => gen.assign(ruleErrs, (0, codegen_1._)`${e}.errors`), () => gen.throw(e)));
        return ruleErrs;
      }
      function validateSync() {
        const validateErrs = (0, codegen_1._)`${validateRef}.errors`;
        gen.assign(validateErrs, null);
        assignValid(codegen_1.nil);
        return validateErrs;
      }
      function assignValid(_await = def.async ? (0, codegen_1._)`await ` : codegen_1.nil) {
        const passCxt = it.opts.passContext ? names_1.default.this : names_1.default.self;
        const passSchema = !("compile" in def && !$data || def.schema === false);
        gen.assign(valid, (0, codegen_1._)`${_await}${(0, code_1.callValidateCode)(cxt, validateRef, passCxt, passSchema)}`, def.modifying);
      }
      function reportErrs(errors) {
        var _a2;
        gen.if((0, codegen_1.not)((_a2 = def.valid) !== null && _a2 !== void 0 ? _a2 : valid), errors);
      }
    }
    exports.funcKeywordCode = funcKeywordCode;
    function modifyData(cxt) {
      const { gen, data, it } = cxt;
      gen.if(it.parentData, () => gen.assign(data, (0, codegen_1._)`${it.parentData}[${it.parentDataProperty}]`));
    }
    function addErrs(cxt, errs) {
      const { gen } = cxt;
      gen.if((0, codegen_1._)`Array.isArray(${errs})`, () => {
        gen.assign(names_1.default.vErrors, (0, codegen_1._)`${names_1.default.vErrors} === null ? ${errs} : ${names_1.default.vErrors}.concat(${errs})`).assign(names_1.default.errors, (0, codegen_1._)`${names_1.default.vErrors}.length`);
        (0, errors_1.extendErrors)(cxt);
      }, () => cxt.error());
    }
    function checkAsyncKeyword({ schemaEnv }, def) {
      if (def.async && !schemaEnv.$async)
        throw new Error("async keyword in sync schema");
    }
    function useKeyword(gen, keyword, result) {
      if (result === void 0)
        throw new Error(`keyword "${keyword}" failed to compile`);
      return gen.scopeValue("keyword", typeof result == "function" ? { ref: result } : { ref: result, code: (0, codegen_1.stringify)(result) });
    }
    function validSchemaType(schema, schemaType, allowUndefined = false) {
      return !schemaType.length || schemaType.some((st) => st === "array" ? Array.isArray(schema) : st === "object" ? schema && typeof schema == "object" && !Array.isArray(schema) : typeof schema == st || allowUndefined && typeof schema == "undefined");
    }
    exports.validSchemaType = validSchemaType;
    function validateKeywordUsage({ schema, opts, self, errSchemaPath }, def, keyword) {
      if (Array.isArray(def.keyword) ? !def.keyword.includes(keyword) : def.keyword !== keyword) {
        throw new Error("ajv implementation error");
      }
      const deps = def.dependencies;
      if (deps === null || deps === void 0 ? void 0 : deps.some((kwd) => !Object.prototype.hasOwnProperty.call(schema, kwd))) {
        throw new Error(`parent schema must have dependencies of ${keyword}: ${deps.join(",")}`);
      }
      if (def.validateSchema) {
        const valid = def.validateSchema(schema[keyword]);
        if (!valid) {
          const msg = `keyword "${keyword}" value is invalid at path "${errSchemaPath}": ` + self.errorsText(def.validateSchema.errors);
          if (opts.validateSchema === "log")
            self.logger.error(msg);
          else
            throw new Error(msg);
        }
      }
    }
    exports.validateKeywordUsage = validateKeywordUsage;
  }
});

// node_modules/ajv/dist/compile/validate/subschema.js
var require_subschema = __commonJS({
  "node_modules/ajv/dist/compile/validate/subschema.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.extendSubschemaMode = exports.extendSubschemaData = exports.getSubschema = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    function getSubschema(it, { keyword, schemaProp, schema, schemaPath, errSchemaPath, topSchemaRef }) {
      if (keyword !== void 0 && schema !== void 0) {
        throw new Error('both "keyword" and "schema" passed, only one allowed');
      }
      if (keyword !== void 0) {
        const sch = it.schema[keyword];
        return schemaProp === void 0 ? {
          schema: sch,
          schemaPath: (0, codegen_1._)`${it.schemaPath}${(0, codegen_1.getProperty)(keyword)}`,
          errSchemaPath: `${it.errSchemaPath}/${keyword}`
        } : {
          schema: sch[schemaProp],
          schemaPath: (0, codegen_1._)`${it.schemaPath}${(0, codegen_1.getProperty)(keyword)}${(0, codegen_1.getProperty)(schemaProp)}`,
          errSchemaPath: `${it.errSchemaPath}/${keyword}/${(0, util_1.escapeFragment)(schemaProp)}`
        };
      }
      if (schema !== void 0) {
        if (schemaPath === void 0 || errSchemaPath === void 0 || topSchemaRef === void 0) {
          throw new Error('"schemaPath", "errSchemaPath" and "topSchemaRef" are required with "schema"');
        }
        return {
          schema,
          schemaPath,
          topSchemaRef,
          errSchemaPath
        };
      }
      throw new Error('either "keyword" or "schema" must be passed');
    }
    exports.getSubschema = getSubschema;
    function extendSubschemaData(subschema, it, { dataProp, dataPropType: dpType, data, dataTypes, propertyName }) {
      if (data !== void 0 && dataProp !== void 0) {
        throw new Error('both "data" and "dataProp" passed, only one allowed');
      }
      const { gen } = it;
      if (dataProp !== void 0) {
        const { errorPath, dataPathArr, opts } = it;
        const nextData = gen.let("data", (0, codegen_1._)`${it.data}${(0, codegen_1.getProperty)(dataProp)}`, true);
        dataContextProps(nextData);
        subschema.errorPath = (0, codegen_1.str)`${errorPath}${(0, util_1.getErrorPath)(dataProp, dpType, opts.jsPropertySyntax)}`;
        subschema.parentDataProperty = (0, codegen_1._)`${dataProp}`;
        subschema.dataPathArr = [...dataPathArr, subschema.parentDataProperty];
      }
      if (data !== void 0) {
        const nextData = data instanceof codegen_1.Name ? data : gen.let("data", data, true);
        dataContextProps(nextData);
        if (propertyName !== void 0)
          subschema.propertyName = propertyName;
      }
      if (dataTypes)
        subschema.dataTypes = dataTypes;
      function dataContextProps(_nextData) {
        subschema.data = _nextData;
        subschema.dataLevel = it.dataLevel + 1;
        subschema.dataTypes = [];
        it.definedProperties = /* @__PURE__ */ new Set();
        subschema.parentData = it.data;
        subschema.dataNames = [...it.dataNames, _nextData];
      }
    }
    exports.extendSubschemaData = extendSubschemaData;
    function extendSubschemaMode(subschema, { jtdDiscriminator, jtdMetadata, compositeRule, createErrors, allErrors }) {
      if (compositeRule !== void 0)
        subschema.compositeRule = compositeRule;
      if (createErrors !== void 0)
        subschema.createErrors = createErrors;
      if (allErrors !== void 0)
        subschema.allErrors = allErrors;
      subschema.jtdDiscriminator = jtdDiscriminator;
      subschema.jtdMetadata = jtdMetadata;
    }
    exports.extendSubschemaMode = extendSubschemaMode;
  }
});

// node_modules/fast-deep-equal/index.js
var require_fast_deep_equal = __commonJS({
  "node_modules/fast-deep-equal/index.js"(exports, module) {
    "use strict";
    module.exports = function equal(a, b) {
      if (a === b) return true;
      if (a && b && typeof a == "object" && typeof b == "object") {
        if (a.constructor !== b.constructor) return false;
        var length, i, keys;
        if (Array.isArray(a)) {
          length = a.length;
          if (length != b.length) return false;
          for (i = length; i-- !== 0; )
            if (!equal(a[i], b[i])) return false;
          return true;
        }
        if (a.constructor === RegExp) return a.source === b.source && a.flags === b.flags;
        if (a.valueOf !== Object.prototype.valueOf) return a.valueOf() === b.valueOf();
        if (a.toString !== Object.prototype.toString) return a.toString() === b.toString();
        keys = Object.keys(a);
        length = keys.length;
        if (length !== Object.keys(b).length) return false;
        for (i = length; i-- !== 0; )
          if (!Object.prototype.hasOwnProperty.call(b, keys[i])) return false;
        for (i = length; i-- !== 0; ) {
          var key = keys[i];
          if (!equal(a[key], b[key])) return false;
        }
        return true;
      }
      return a !== a && b !== b;
    };
  }
});

// node_modules/json-schema-traverse/index.js
var require_json_schema_traverse = __commonJS({
  "node_modules/json-schema-traverse/index.js"(exports, module) {
    "use strict";
    var traverse = module.exports = function(schema, opts, cb) {
      if (typeof opts == "function") {
        cb = opts;
        opts = {};
      }
      cb = opts.cb || cb;
      var pre = typeof cb == "function" ? cb : cb.pre || function() {
      };
      var post = cb.post || function() {
      };
      _traverse(opts, pre, post, schema, "", schema);
    };
    traverse.keywords = {
      additionalItems: true,
      items: true,
      contains: true,
      additionalProperties: true,
      propertyNames: true,
      not: true,
      if: true,
      then: true,
      else: true
    };
    traverse.arrayKeywords = {
      items: true,
      allOf: true,
      anyOf: true,
      oneOf: true
    };
    traverse.propsKeywords = {
      $defs: true,
      definitions: true,
      properties: true,
      patternProperties: true,
      dependencies: true
    };
    traverse.skipKeywords = {
      default: true,
      enum: true,
      const: true,
      required: true,
      maximum: true,
      minimum: true,
      exclusiveMaximum: true,
      exclusiveMinimum: true,
      multipleOf: true,
      maxLength: true,
      minLength: true,
      pattern: true,
      format: true,
      maxItems: true,
      minItems: true,
      uniqueItems: true,
      maxProperties: true,
      minProperties: true
    };
    function _traverse(opts, pre, post, schema, jsonPtr, rootSchema, parentJsonPtr, parentKeyword, parentSchema, keyIndex) {
      if (schema && typeof schema == "object" && !Array.isArray(schema)) {
        pre(schema, jsonPtr, rootSchema, parentJsonPtr, parentKeyword, parentSchema, keyIndex);
        for (var key in schema) {
          var sch = schema[key];
          if (Array.isArray(sch)) {
            if (key in traverse.arrayKeywords) {
              for (var i = 0; i < sch.length; i++)
                _traverse(opts, pre, post, sch[i], jsonPtr + "/" + key + "/" + i, rootSchema, jsonPtr, key, schema, i);
            }
          } else if (key in traverse.propsKeywords) {
            if (sch && typeof sch == "object") {
              for (var prop in sch)
                _traverse(opts, pre, post, sch[prop], jsonPtr + "/" + key + "/" + escapeJsonPtr(prop), rootSchema, jsonPtr, key, schema, prop);
            }
          } else if (key in traverse.keywords || opts.allKeys && !(key in traverse.skipKeywords)) {
            _traverse(opts, pre, post, sch, jsonPtr + "/" + key, rootSchema, jsonPtr, key, schema);
          }
        }
        post(schema, jsonPtr, rootSchema, parentJsonPtr, parentKeyword, parentSchema, keyIndex);
      }
    }
    function escapeJsonPtr(str2) {
      return str2.replace(/~/g, "~0").replace(/\//g, "~1");
    }
  }
});

// node_modules/ajv/dist/compile/resolve.js
var require_resolve = __commonJS({
  "node_modules/ajv/dist/compile/resolve.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.getSchemaRefs = exports.resolveUrl = exports.normalizeId = exports._getFullPath = exports.getFullPath = exports.inlineRef = void 0;
    var util_1 = require_util();
    var equal = require_fast_deep_equal();
    var traverse = require_json_schema_traverse();
    var SIMPLE_INLINED = /* @__PURE__ */ new Set([
      "type",
      "format",
      "pattern",
      "maxLength",
      "minLength",
      "maxProperties",
      "minProperties",
      "maxItems",
      "minItems",
      "maximum",
      "minimum",
      "uniqueItems",
      "multipleOf",
      "required",
      "enum",
      "const"
    ]);
    function inlineRef(schema, limit = true) {
      if (typeof schema == "boolean")
        return true;
      if (limit === true)
        return !hasRef(schema);
      if (!limit)
        return false;
      return countKeys(schema) <= limit;
    }
    exports.inlineRef = inlineRef;
    var REF_KEYWORDS = /* @__PURE__ */ new Set([
      "$ref",
      "$recursiveRef",
      "$recursiveAnchor",
      "$dynamicRef",
      "$dynamicAnchor"
    ]);
    function hasRef(schema) {
      for (const key in schema) {
        if (REF_KEYWORDS.has(key))
          return true;
        const sch = schema[key];
        if (Array.isArray(sch) && sch.some(hasRef))
          return true;
        if (typeof sch == "object" && hasRef(sch))
          return true;
      }
      return false;
    }
    function countKeys(schema) {
      let count3 = 0;
      for (const key in schema) {
        if (key === "$ref")
          return Infinity;
        count3++;
        if (SIMPLE_INLINED.has(key))
          continue;
        if (typeof schema[key] == "object") {
          (0, util_1.eachItem)(schema[key], (sch) => count3 += countKeys(sch));
        }
        if (count3 === Infinity)
          return Infinity;
      }
      return count3;
    }
    function getFullPath(resolver, id = "", normalize) {
      if (normalize !== false)
        id = normalizeId(id);
      const p = resolver.parse(id);
      return _getFullPath(resolver, p);
    }
    exports.getFullPath = getFullPath;
    function _getFullPath(resolver, p) {
      const serialized = resolver.serialize(p);
      return serialized.split("#")[0] + "#";
    }
    exports._getFullPath = _getFullPath;
    var TRAILING_SLASH_HASH = /#\/?$/;
    function normalizeId(id) {
      return id ? id.replace(TRAILING_SLASH_HASH, "") : "";
    }
    exports.normalizeId = normalizeId;
    function resolveUrl(resolver, baseId, id) {
      id = normalizeId(id);
      return resolver.resolve(baseId, id);
    }
    exports.resolveUrl = resolveUrl;
    var ANCHOR = /^[a-z_][-a-z0-9._]*$/i;
    function getSchemaRefs(schema, baseId) {
      if (typeof schema == "boolean")
        return {};
      const { schemaId, uriResolver } = this.opts;
      const schId = normalizeId(schema[schemaId] || baseId);
      const baseIds = { "": schId };
      const pathPrefix = getFullPath(uriResolver, schId, false);
      const localRefs = {};
      const schemaRefs = /* @__PURE__ */ new Set();
      traverse(schema, { allKeys: true }, (sch, jsonPtr, _, parentJsonPtr) => {
        if (parentJsonPtr === void 0)
          return;
        const fullPath = pathPrefix + jsonPtr;
        let innerBaseId = baseIds[parentJsonPtr];
        if (typeof sch[schemaId] == "string")
          innerBaseId = addRef.call(this, sch[schemaId]);
        addAnchor.call(this, sch.$anchor);
        addAnchor.call(this, sch.$dynamicAnchor);
        baseIds[jsonPtr] = innerBaseId;
        function addRef(ref) {
          const _resolve = this.opts.uriResolver.resolve;
          ref = normalizeId(innerBaseId ? _resolve(innerBaseId, ref) : ref);
          if (schemaRefs.has(ref))
            throw ambiguos(ref);
          schemaRefs.add(ref);
          let schOrRef = this.refs[ref];
          if (typeof schOrRef == "string")
            schOrRef = this.refs[schOrRef];
          if (typeof schOrRef == "object") {
            checkAmbiguosRef(sch, schOrRef.schema, ref);
          } else if (ref !== normalizeId(fullPath)) {
            if (ref[0] === "#") {
              checkAmbiguosRef(sch, localRefs[ref], ref);
              localRefs[ref] = sch;
            } else {
              this.refs[ref] = fullPath;
            }
          }
          return ref;
        }
        function addAnchor(anchor) {
          if (typeof anchor == "string") {
            if (!ANCHOR.test(anchor))
              throw new Error(`invalid anchor "${anchor}"`);
            addRef.call(this, `#${anchor}`);
          }
        }
      });
      return localRefs;
      function checkAmbiguosRef(sch1, sch2, ref) {
        if (sch2 !== void 0 && !equal(sch1, sch2))
          throw ambiguos(ref);
      }
      function ambiguos(ref) {
        return new Error(`reference "${ref}" resolves to more than one schema`);
      }
    }
    exports.getSchemaRefs = getSchemaRefs;
  }
});

// node_modules/ajv/dist/compile/validate/index.js
var require_validate = __commonJS({
  "node_modules/ajv/dist/compile/validate/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.getData = exports.KeywordCxt = exports.validateFunctionCode = void 0;
    var boolSchema_1 = require_boolSchema();
    var dataType_1 = require_dataType();
    var applicability_1 = require_applicability();
    var dataType_2 = require_dataType();
    var defaults_1 = require_defaults();
    var keyword_1 = require_keyword();
    var subschema_1 = require_subschema();
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var resolve_1 = require_resolve();
    var util_1 = require_util();
    var errors_1 = require_errors();
    function validateFunctionCode(it) {
      if (isSchemaObj(it)) {
        checkKeywords(it);
        if (schemaCxtHasRules(it)) {
          topSchemaObjCode(it);
          return;
        }
      }
      validateFunction(it, () => (0, boolSchema_1.topBoolOrEmptySchema)(it));
    }
    exports.validateFunctionCode = validateFunctionCode;
    function validateFunction({ gen, validateName, schema, schemaEnv, opts }, body) {
      if (opts.code.es5) {
        gen.func(validateName, (0, codegen_1._)`${names_1.default.data}, ${names_1.default.valCxt}`, schemaEnv.$async, () => {
          gen.code((0, codegen_1._)`"use strict"; ${funcSourceUrl(schema, opts)}`);
          destructureValCxtES5(gen, opts);
          gen.code(body);
        });
      } else {
        gen.func(validateName, (0, codegen_1._)`${names_1.default.data}, ${destructureValCxt(opts)}`, schemaEnv.$async, () => gen.code(funcSourceUrl(schema, opts)).code(body));
      }
    }
    function destructureValCxt(opts) {
      return (0, codegen_1._)`{${names_1.default.instancePath}="", ${names_1.default.parentData}, ${names_1.default.parentDataProperty}, ${names_1.default.rootData}=${names_1.default.data}${opts.dynamicRef ? (0, codegen_1._)`, ${names_1.default.dynamicAnchors}={}` : codegen_1.nil}}={}`;
    }
    function destructureValCxtES5(gen, opts) {
      gen.if(names_1.default.valCxt, () => {
        gen.var(names_1.default.instancePath, (0, codegen_1._)`${names_1.default.valCxt}.${names_1.default.instancePath}`);
        gen.var(names_1.default.parentData, (0, codegen_1._)`${names_1.default.valCxt}.${names_1.default.parentData}`);
        gen.var(names_1.default.parentDataProperty, (0, codegen_1._)`${names_1.default.valCxt}.${names_1.default.parentDataProperty}`);
        gen.var(names_1.default.rootData, (0, codegen_1._)`${names_1.default.valCxt}.${names_1.default.rootData}`);
        if (opts.dynamicRef)
          gen.var(names_1.default.dynamicAnchors, (0, codegen_1._)`${names_1.default.valCxt}.${names_1.default.dynamicAnchors}`);
      }, () => {
        gen.var(names_1.default.instancePath, (0, codegen_1._)`""`);
        gen.var(names_1.default.parentData, (0, codegen_1._)`undefined`);
        gen.var(names_1.default.parentDataProperty, (0, codegen_1._)`undefined`);
        gen.var(names_1.default.rootData, names_1.default.data);
        if (opts.dynamicRef)
          gen.var(names_1.default.dynamicAnchors, (0, codegen_1._)`{}`);
      });
    }
    function topSchemaObjCode(it) {
      const { schema, opts, gen } = it;
      validateFunction(it, () => {
        if (opts.$comment && schema.$comment)
          commentKeyword(it);
        checkNoDefault(it);
        gen.let(names_1.default.vErrors, null);
        gen.let(names_1.default.errors, 0);
        if (opts.unevaluated)
          resetEvaluated(it);
        typeAndKeywords(it);
        returnResults(it);
      });
      return;
    }
    function resetEvaluated(it) {
      const { gen, validateName } = it;
      it.evaluated = gen.const("evaluated", (0, codegen_1._)`${validateName}.evaluated`);
      gen.if((0, codegen_1._)`${it.evaluated}.dynamicProps`, () => gen.assign((0, codegen_1._)`${it.evaluated}.props`, (0, codegen_1._)`undefined`));
      gen.if((0, codegen_1._)`${it.evaluated}.dynamicItems`, () => gen.assign((0, codegen_1._)`${it.evaluated}.items`, (0, codegen_1._)`undefined`));
    }
    function funcSourceUrl(schema, opts) {
      const schId = typeof schema == "object" && schema[opts.schemaId];
      return schId && (opts.code.source || opts.code.process) ? (0, codegen_1._)`/*# sourceURL=${schId} */` : codegen_1.nil;
    }
    function subschemaCode(it, valid) {
      if (isSchemaObj(it)) {
        checkKeywords(it);
        if (schemaCxtHasRules(it)) {
          subSchemaObjCode(it, valid);
          return;
        }
      }
      (0, boolSchema_1.boolOrEmptySchema)(it, valid);
    }
    function schemaCxtHasRules({ schema, self }) {
      if (typeof schema == "boolean")
        return !schema;
      for (const key in schema)
        if (self.RULES.all[key])
          return true;
      return false;
    }
    function isSchemaObj(it) {
      return typeof it.schema != "boolean";
    }
    function subSchemaObjCode(it, valid) {
      const { schema, gen, opts } = it;
      if (opts.$comment && schema.$comment)
        commentKeyword(it);
      updateContext(it);
      checkAsyncSchema(it);
      const errsCount = gen.const("_errs", names_1.default.errors);
      typeAndKeywords(it, errsCount);
      gen.var(valid, (0, codegen_1._)`${errsCount} === ${names_1.default.errors}`);
    }
    function checkKeywords(it) {
      (0, util_1.checkUnknownRules)(it);
      checkRefsAndKeywords(it);
    }
    function typeAndKeywords(it, errsCount) {
      if (it.opts.jtd)
        return schemaKeywords(it, [], false, errsCount);
      const types = (0, dataType_1.getSchemaTypes)(it.schema);
      const checkedTypes = (0, dataType_1.coerceAndCheckDataType)(it, types);
      schemaKeywords(it, types, !checkedTypes, errsCount);
    }
    function checkRefsAndKeywords(it) {
      const { schema, errSchemaPath, opts, self } = it;
      if (schema.$ref && opts.ignoreKeywordsWithRef && (0, util_1.schemaHasRulesButRef)(schema, self.RULES)) {
        self.logger.warn(`$ref: keywords ignored in schema at path "${errSchemaPath}"`);
      }
    }
    function checkNoDefault(it) {
      const { schema, opts } = it;
      if (schema.default !== void 0 && opts.useDefaults && opts.strictSchema) {
        (0, util_1.checkStrictMode)(it, "default is ignored in the schema root");
      }
    }
    function updateContext(it) {
      const schId = it.schema[it.opts.schemaId];
      if (schId)
        it.baseId = (0, resolve_1.resolveUrl)(it.opts.uriResolver, it.baseId, schId);
    }
    function checkAsyncSchema(it) {
      if (it.schema.$async && !it.schemaEnv.$async)
        throw new Error("async schema in sync schema");
    }
    function commentKeyword({ gen, schemaEnv, schema, errSchemaPath, opts }) {
      const msg = schema.$comment;
      if (opts.$comment === true) {
        gen.code((0, codegen_1._)`${names_1.default.self}.logger.log(${msg})`);
      } else if (typeof opts.$comment == "function") {
        const schemaPath = (0, codegen_1.str)`${errSchemaPath}/$comment`;
        const rootName = gen.scopeValue("root", { ref: schemaEnv.root });
        gen.code((0, codegen_1._)`${names_1.default.self}.opts.$comment(${msg}, ${schemaPath}, ${rootName}.schema)`);
      }
    }
    function returnResults(it) {
      const { gen, schemaEnv, validateName, ValidationError, opts } = it;
      if (schemaEnv.$async) {
        gen.if((0, codegen_1._)`${names_1.default.errors} === 0`, () => gen.return(names_1.default.data), () => gen.throw((0, codegen_1._)`new ${ValidationError}(${names_1.default.vErrors})`));
      } else {
        gen.assign((0, codegen_1._)`${validateName}.errors`, names_1.default.vErrors);
        if (opts.unevaluated)
          assignEvaluated(it);
        gen.return((0, codegen_1._)`${names_1.default.errors} === 0`);
      }
    }
    function assignEvaluated({ gen, evaluated, props, items }) {
      if (props instanceof codegen_1.Name)
        gen.assign((0, codegen_1._)`${evaluated}.props`, props);
      if (items instanceof codegen_1.Name)
        gen.assign((0, codegen_1._)`${evaluated}.items`, items);
    }
    function schemaKeywords(it, types, typeErrors, errsCount) {
      const { gen, schema, data, allErrors, opts, self } = it;
      const { RULES } = self;
      if (schema.$ref && (opts.ignoreKeywordsWithRef || !(0, util_1.schemaHasRulesButRef)(schema, RULES))) {
        gen.block(() => keywordCode(it, "$ref", RULES.all.$ref.definition));
        return;
      }
      if (!opts.jtd)
        checkStrictTypes(it, types);
      gen.block(() => {
        for (const group of RULES.rules)
          groupKeywords(group);
        groupKeywords(RULES.post);
      });
      function groupKeywords(group) {
        if (!(0, applicability_1.shouldUseGroup)(schema, group))
          return;
        if (group.type) {
          gen.if((0, dataType_2.checkDataType)(group.type, data, opts.strictNumbers));
          iterateKeywords(it, group);
          if (types.length === 1 && types[0] === group.type && typeErrors) {
            gen.else();
            (0, dataType_2.reportTypeError)(it);
          }
          gen.endIf();
        } else {
          iterateKeywords(it, group);
        }
        if (!allErrors)
          gen.if((0, codegen_1._)`${names_1.default.errors} === ${errsCount || 0}`);
      }
    }
    function iterateKeywords(it, group) {
      const { gen, schema, opts: { useDefaults } } = it;
      if (useDefaults)
        (0, defaults_1.assignDefaults)(it, group.type);
      gen.block(() => {
        for (const rule of group.rules) {
          if ((0, applicability_1.shouldUseRule)(schema, rule)) {
            keywordCode(it, rule.keyword, rule.definition, group.type);
          }
        }
      });
    }
    function checkStrictTypes(it, types) {
      if (it.schemaEnv.meta || !it.opts.strictTypes)
        return;
      checkContextTypes(it, types);
      if (!it.opts.allowUnionTypes)
        checkMultipleTypes(it, types);
      checkKeywordTypes(it, it.dataTypes);
    }
    function checkContextTypes(it, types) {
      if (!types.length)
        return;
      if (!it.dataTypes.length) {
        it.dataTypes = types;
        return;
      }
      types.forEach((t) => {
        if (!includesType(it.dataTypes, t)) {
          strictTypesError(it, `type "${t}" not allowed by context "${it.dataTypes.join(",")}"`);
        }
      });
      narrowSchemaTypes(it, types);
    }
    function checkMultipleTypes(it, ts) {
      if (ts.length > 1 && !(ts.length === 2 && ts.includes("null"))) {
        strictTypesError(it, "use allowUnionTypes to allow union type keyword");
      }
    }
    function checkKeywordTypes(it, ts) {
      const rules = it.self.RULES.all;
      for (const keyword in rules) {
        const rule = rules[keyword];
        if (typeof rule == "object" && (0, applicability_1.shouldUseRule)(it.schema, rule)) {
          const { type } = rule.definition;
          if (type.length && !type.some((t) => hasApplicableType(ts, t))) {
            strictTypesError(it, `missing type "${type.join(",")}" for keyword "${keyword}"`);
          }
        }
      }
    }
    function hasApplicableType(schTs, kwdT) {
      return schTs.includes(kwdT) || kwdT === "number" && schTs.includes("integer");
    }
    function includesType(ts, t) {
      return ts.includes(t) || t === "integer" && ts.includes("number");
    }
    function narrowSchemaTypes(it, withTypes) {
      const ts = [];
      for (const t of it.dataTypes) {
        if (includesType(withTypes, t))
          ts.push(t);
        else if (withTypes.includes("integer") && t === "number")
          ts.push("integer");
      }
      it.dataTypes = ts;
    }
    function strictTypesError(it, msg) {
      const schemaPath = it.schemaEnv.baseId + it.errSchemaPath;
      msg += ` at "${schemaPath}" (strictTypes)`;
      (0, util_1.checkStrictMode)(it, msg, it.opts.strictTypes);
    }
    var KeywordCxt = class {
      constructor(it, def, keyword) {
        (0, keyword_1.validateKeywordUsage)(it, def, keyword);
        this.gen = it.gen;
        this.allErrors = it.allErrors;
        this.keyword = keyword;
        this.data = it.data;
        this.schema = it.schema[keyword];
        this.$data = def.$data && it.opts.$data && this.schema && this.schema.$data;
        this.schemaValue = (0, util_1.schemaRefOrVal)(it, this.schema, keyword, this.$data);
        this.schemaType = def.schemaType;
        this.parentSchema = it.schema;
        this.params = {};
        this.it = it;
        this.def = def;
        if (this.$data) {
          this.schemaCode = it.gen.const("vSchema", getData(this.$data, it));
        } else {
          this.schemaCode = this.schemaValue;
          if (!(0, keyword_1.validSchemaType)(this.schema, def.schemaType, def.allowUndefined)) {
            throw new Error(`${keyword} value must be ${JSON.stringify(def.schemaType)}`);
          }
        }
        if ("code" in def ? def.trackErrors : def.errors !== false) {
          this.errsCount = it.gen.const("_errs", names_1.default.errors);
        }
      }
      result(condition, successAction, failAction) {
        this.failResult((0, codegen_1.not)(condition), successAction, failAction);
      }
      failResult(condition, successAction, failAction) {
        this.gen.if(condition);
        if (failAction)
          failAction();
        else
          this.error();
        if (successAction) {
          this.gen.else();
          successAction();
          if (this.allErrors)
            this.gen.endIf();
        } else {
          if (this.allErrors)
            this.gen.endIf();
          else
            this.gen.else();
        }
      }
      pass(condition, failAction) {
        this.failResult((0, codegen_1.not)(condition), void 0, failAction);
      }
      fail(condition) {
        if (condition === void 0) {
          this.error();
          if (!this.allErrors)
            this.gen.if(false);
          return;
        }
        this.gen.if(condition);
        this.error();
        if (this.allErrors)
          this.gen.endIf();
        else
          this.gen.else();
      }
      fail$data(condition) {
        if (!this.$data)
          return this.fail(condition);
        const { schemaCode } = this;
        this.fail((0, codegen_1._)`${schemaCode} !== undefined && (${(0, codegen_1.or)(this.invalid$data(), condition)})`);
      }
      error(append, errorParams, errorPaths) {
        if (errorParams) {
          this.setParams(errorParams);
          this._error(append, errorPaths);
          this.setParams({});
          return;
        }
        this._error(append, errorPaths);
      }
      _error(append, errorPaths) {
        ;
        (append ? errors_1.reportExtraError : errors_1.reportError)(this, this.def.error, errorPaths);
      }
      $dataError() {
        (0, errors_1.reportError)(this, this.def.$dataError || errors_1.keyword$DataError);
      }
      reset() {
        if (this.errsCount === void 0)
          throw new Error('add "trackErrors" to keyword definition');
        (0, errors_1.resetErrorsCount)(this.gen, this.errsCount);
      }
      ok(cond) {
        if (!this.allErrors)
          this.gen.if(cond);
      }
      setParams(obj, assign) {
        if (assign)
          Object.assign(this.params, obj);
        else
          this.params = obj;
      }
      block$data(valid, codeBlock, $dataValid = codegen_1.nil) {
        this.gen.block(() => {
          this.check$data(valid, $dataValid);
          codeBlock();
        });
      }
      check$data(valid = codegen_1.nil, $dataValid = codegen_1.nil) {
        if (!this.$data)
          return;
        const { gen, schemaCode, schemaType, def } = this;
        gen.if((0, codegen_1.or)((0, codegen_1._)`${schemaCode} === undefined`, $dataValid));
        if (valid !== codegen_1.nil)
          gen.assign(valid, true);
        if (schemaType.length || def.validateSchema) {
          gen.elseIf(this.invalid$data());
          this.$dataError();
          if (valid !== codegen_1.nil)
            gen.assign(valid, false);
        }
        gen.else();
      }
      invalid$data() {
        const { gen, schemaCode, schemaType, def, it } = this;
        return (0, codegen_1.or)(wrong$DataType(), invalid$DataSchema());
        function wrong$DataType() {
          if (schemaType.length) {
            if (!(schemaCode instanceof codegen_1.Name))
              throw new Error("ajv implementation error");
            const st = Array.isArray(schemaType) ? schemaType : [schemaType];
            return (0, codegen_1._)`${(0, dataType_2.checkDataTypes)(st, schemaCode, it.opts.strictNumbers, dataType_2.DataType.Wrong)}`;
          }
          return codegen_1.nil;
        }
        function invalid$DataSchema() {
          if (def.validateSchema) {
            const validateSchemaRef = gen.scopeValue("validate$data", { ref: def.validateSchema });
            return (0, codegen_1._)`!${validateSchemaRef}(${schemaCode})`;
          }
          return codegen_1.nil;
        }
      }
      subschema(appl, valid) {
        const subschema = (0, subschema_1.getSubschema)(this.it, appl);
        (0, subschema_1.extendSubschemaData)(subschema, this.it, appl);
        (0, subschema_1.extendSubschemaMode)(subschema, appl);
        const nextContext = { ...this.it, ...subschema, items: void 0, props: void 0 };
        subschemaCode(nextContext, valid);
        return nextContext;
      }
      mergeEvaluated(schemaCxt, toName) {
        const { it, gen } = this;
        if (!it.opts.unevaluated)
          return;
        if (it.props !== true && schemaCxt.props !== void 0) {
          it.props = util_1.mergeEvaluated.props(gen, schemaCxt.props, it.props, toName);
        }
        if (it.items !== true && schemaCxt.items !== void 0) {
          it.items = util_1.mergeEvaluated.items(gen, schemaCxt.items, it.items, toName);
        }
      }
      mergeValidEvaluated(schemaCxt, valid) {
        const { it, gen } = this;
        if (it.opts.unevaluated && (it.props !== true || it.items !== true)) {
          gen.if(valid, () => this.mergeEvaluated(schemaCxt, codegen_1.Name));
          return true;
        }
      }
    };
    exports.KeywordCxt = KeywordCxt;
    function keywordCode(it, keyword, def, ruleType) {
      const cxt = new KeywordCxt(it, def, keyword);
      if ("code" in def) {
        def.code(cxt, ruleType);
      } else if (cxt.$data && def.validate) {
        (0, keyword_1.funcKeywordCode)(cxt, def);
      } else if ("macro" in def) {
        (0, keyword_1.macroKeywordCode)(cxt, def);
      } else if (def.compile || def.validate) {
        (0, keyword_1.funcKeywordCode)(cxt, def);
      }
    }
    var JSON_POINTER = /^\/(?:[^~]|~0|~1)*$/;
    var RELATIVE_JSON_POINTER = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
    function getData($data, { dataLevel, dataNames, dataPathArr }) {
      let jsonPointer;
      let data;
      if ($data === "")
        return names_1.default.rootData;
      if ($data[0] === "/") {
        if (!JSON_POINTER.test($data))
          throw new Error(`Invalid JSON-pointer: ${$data}`);
        jsonPointer = $data;
        data = names_1.default.rootData;
      } else {
        const matches = RELATIVE_JSON_POINTER.exec($data);
        if (!matches)
          throw new Error(`Invalid JSON-pointer: ${$data}`);
        const up = +matches[1];
        jsonPointer = matches[2];
        if (jsonPointer === "#") {
          if (up >= dataLevel)
            throw new Error(errorMsg("property/index", up));
          return dataPathArr[dataLevel - up];
        }
        if (up > dataLevel)
          throw new Error(errorMsg("data", up));
        data = dataNames[dataLevel - up];
        if (!jsonPointer)
          return data;
      }
      let expr = data;
      const segments = jsonPointer.split("/");
      for (const segment of segments) {
        if (segment) {
          data = (0, codegen_1._)`${data}${(0, codegen_1.getProperty)((0, util_1.unescapeJsonPointer)(segment))}`;
          expr = (0, codegen_1._)`${expr} && ${data}`;
        }
      }
      return expr;
      function errorMsg(pointerType, up) {
        return `Cannot access ${pointerType} ${up} levels up, current level is ${dataLevel}`;
      }
    }
    exports.getData = getData;
  }
});

// node_modules/ajv/dist/runtime/validation_error.js
var require_validation_error = __commonJS({
  "node_modules/ajv/dist/runtime/validation_error.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var ValidationError = class extends Error {
      constructor(errors) {
        super("validation failed");
        this.errors = errors;
        this.ajv = this.validation = true;
      }
    };
    exports.default = ValidationError;
  }
});

// node_modules/ajv/dist/compile/ref_error.js
var require_ref_error = __commonJS({
  "node_modules/ajv/dist/compile/ref_error.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var resolve_1 = require_resolve();
    var MissingRefError = class extends Error {
      constructor(resolver, baseId, ref, msg) {
        super(msg || `can't resolve reference ${ref} from id ${baseId}`);
        this.missingRef = (0, resolve_1.resolveUrl)(resolver, baseId, ref);
        this.missingSchema = (0, resolve_1.normalizeId)((0, resolve_1.getFullPath)(resolver, this.missingRef));
      }
    };
    exports.default = MissingRefError;
  }
});

// node_modules/ajv/dist/compile/index.js
var require_compile = __commonJS({
  "node_modules/ajv/dist/compile/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.resolveSchema = exports.getCompilingSchema = exports.resolveRef = exports.compileSchema = exports.SchemaEnv = void 0;
    var codegen_1 = require_codegen();
    var validation_error_1 = require_validation_error();
    var names_1 = require_names();
    var resolve_1 = require_resolve();
    var util_1 = require_util();
    var validate_1 = require_validate();
    var SchemaEnv = class {
      constructor(env) {
        var _a;
        this.refs = {};
        this.dynamicAnchors = {};
        let schema;
        if (typeof env.schema == "object")
          schema = env.schema;
        this.schema = env.schema;
        this.schemaId = env.schemaId;
        this.root = env.root || this;
        this.baseId = (_a = env.baseId) !== null && _a !== void 0 ? _a : (0, resolve_1.normalizeId)(schema === null || schema === void 0 ? void 0 : schema[env.schemaId || "$id"]);
        this.schemaPath = env.schemaPath;
        this.localRefs = env.localRefs;
        this.meta = env.meta;
        this.$async = schema === null || schema === void 0 ? void 0 : schema.$async;
        this.refs = {};
      }
    };
    exports.SchemaEnv = SchemaEnv;
    function compileSchema(sch) {
      const _sch = getCompilingSchema.call(this, sch);
      if (_sch)
        return _sch;
      const rootId = (0, resolve_1.getFullPath)(this.opts.uriResolver, sch.root.baseId);
      const { es5, lines: lines2 } = this.opts.code;
      const { ownProperties } = this.opts;
      const gen = new codegen_1.CodeGen(this.scope, { es5, lines: lines2, ownProperties });
      let _ValidationError;
      if (sch.$async) {
        _ValidationError = gen.scopeValue("Error", {
          ref: validation_error_1.default,
          code: (0, codegen_1._)`require("ajv/dist/runtime/validation_error").default`
        });
      }
      const validateName = gen.scopeName("validate");
      sch.validateName = validateName;
      const schemaCxt = {
        gen,
        allErrors: this.opts.allErrors,
        data: names_1.default.data,
        parentData: names_1.default.parentData,
        parentDataProperty: names_1.default.parentDataProperty,
        dataNames: [names_1.default.data],
        dataPathArr: [codegen_1.nil],
        // TODO can its length be used as dataLevel if nil is removed?
        dataLevel: 0,
        dataTypes: [],
        definedProperties: /* @__PURE__ */ new Set(),
        topSchemaRef: gen.scopeValue("schema", this.opts.code.source === true ? { ref: sch.schema, code: (0, codegen_1.stringify)(sch.schema) } : { ref: sch.schema }),
        validateName,
        ValidationError: _ValidationError,
        schema: sch.schema,
        schemaEnv: sch,
        rootId,
        baseId: sch.baseId || rootId,
        schemaPath: codegen_1.nil,
        errSchemaPath: sch.schemaPath || (this.opts.jtd ? "" : "#"),
        errorPath: (0, codegen_1._)`""`,
        opts: this.opts,
        self: this
      };
      let sourceCode;
      try {
        this._compilations.add(sch);
        (0, validate_1.validateFunctionCode)(schemaCxt);
        gen.optimize(this.opts.code.optimize);
        const validateCode = gen.toString();
        sourceCode = `${gen.scopeRefs(names_1.default.scope)}return ${validateCode}`;
        if (this.opts.code.process)
          sourceCode = this.opts.code.process(sourceCode, sch);
        const makeValidate = new Function(`${names_1.default.self}`, `${names_1.default.scope}`, sourceCode);
        const validate = makeValidate(this, this.scope.get());
        this.scope.value(validateName, { ref: validate });
        validate.errors = null;
        validate.schema = sch.schema;
        validate.schemaEnv = sch;
        if (sch.$async)
          validate.$async = true;
        if (this.opts.code.source === true) {
          validate.source = { validateName, validateCode, scopeValues: gen._values };
        }
        if (this.opts.unevaluated) {
          const { props, items } = schemaCxt;
          validate.evaluated = {
            props: props instanceof codegen_1.Name ? void 0 : props,
            items: items instanceof codegen_1.Name ? void 0 : items,
            dynamicProps: props instanceof codegen_1.Name,
            dynamicItems: items instanceof codegen_1.Name
          };
          if (validate.source)
            validate.source.evaluated = (0, codegen_1.stringify)(validate.evaluated);
        }
        sch.validate = validate;
        return sch;
      } catch (e) {
        delete sch.validate;
        delete sch.validateName;
        if (sourceCode)
          this.logger.error("Error compiling schema, function code:", sourceCode);
        throw e;
      } finally {
        this._compilations.delete(sch);
      }
    }
    exports.compileSchema = compileSchema;
    function resolveRef2(root, baseId, ref) {
      var _a;
      ref = (0, resolve_1.resolveUrl)(this.opts.uriResolver, baseId, ref);
      const schOrFunc = root.refs[ref];
      if (schOrFunc)
        return schOrFunc;
      let _sch = resolve2.call(this, root, ref);
      if (_sch === void 0) {
        const schema = (_a = root.localRefs) === null || _a === void 0 ? void 0 : _a[ref];
        const { schemaId } = this.opts;
        if (schema)
          _sch = new SchemaEnv({ schema, schemaId, root, baseId });
      }
      if (_sch === void 0)
        return;
      return root.refs[ref] = inlineOrCompile.call(this, _sch);
    }
    exports.resolveRef = resolveRef2;
    function inlineOrCompile(sch) {
      if ((0, resolve_1.inlineRef)(sch.schema, this.opts.inlineRefs))
        return sch.schema;
      return sch.validate ? sch : compileSchema.call(this, sch);
    }
    function getCompilingSchema(schEnv) {
      for (const sch of this._compilations) {
        if (sameSchemaEnv(sch, schEnv))
          return sch;
      }
    }
    exports.getCompilingSchema = getCompilingSchema;
    function sameSchemaEnv(s1, s2) {
      return s1.schema === s2.schema && s1.root === s2.root && s1.baseId === s2.baseId;
    }
    function resolve2(root, ref) {
      let sch;
      while (typeof (sch = this.refs[ref]) == "string")
        ref = sch;
      return sch || this.schemas[ref] || resolveSchema.call(this, root, ref);
    }
    function resolveSchema(root, ref) {
      const p = this.opts.uriResolver.parse(ref);
      const refPath = (0, resolve_1._getFullPath)(this.opts.uriResolver, p);
      let baseId = (0, resolve_1.getFullPath)(this.opts.uriResolver, root.baseId, void 0);
      if (Object.keys(root.schema).length > 0 && refPath === baseId) {
        return getJsonPointer.call(this, p, root);
      }
      const id = (0, resolve_1.normalizeId)(refPath);
      const schOrRef = this.refs[id] || this.schemas[id];
      if (typeof schOrRef == "string") {
        const sch = resolveSchema.call(this, root, schOrRef);
        if (typeof (sch === null || sch === void 0 ? void 0 : sch.schema) !== "object")
          return;
        return getJsonPointer.call(this, p, sch);
      }
      if (typeof (schOrRef === null || schOrRef === void 0 ? void 0 : schOrRef.schema) !== "object")
        return;
      if (!schOrRef.validate)
        compileSchema.call(this, schOrRef);
      if (id === (0, resolve_1.normalizeId)(ref)) {
        const { schema } = schOrRef;
        const { schemaId } = this.opts;
        const schId = schema[schemaId];
        if (schId)
          baseId = (0, resolve_1.resolveUrl)(this.opts.uriResolver, baseId, schId);
        return new SchemaEnv({ schema, schemaId, root, baseId });
      }
      return getJsonPointer.call(this, p, schOrRef);
    }
    exports.resolveSchema = resolveSchema;
    var PREVENT_SCOPE_CHANGE = /* @__PURE__ */ new Set([
      "properties",
      "patternProperties",
      "enum",
      "dependencies",
      "definitions"
    ]);
    function getJsonPointer(parsedRef, { baseId, schema, root }) {
      var _a;
      if (((_a = parsedRef.fragment) === null || _a === void 0 ? void 0 : _a[0]) !== "/")
        return;
      for (const part of parsedRef.fragment.slice(1).split("/")) {
        if (typeof schema === "boolean")
          return;
        const partSchema = schema[(0, util_1.unescapeFragment)(part)];
        if (partSchema === void 0)
          return;
        schema = partSchema;
        const schId = typeof schema === "object" && schema[this.opts.schemaId];
        if (!PREVENT_SCOPE_CHANGE.has(part) && schId) {
          baseId = (0, resolve_1.resolveUrl)(this.opts.uriResolver, baseId, schId);
        }
      }
      let env;
      if (typeof schema != "boolean" && schema.$ref && !(0, util_1.schemaHasRulesButRef)(schema, this.RULES)) {
        const $ref = (0, resolve_1.resolveUrl)(this.opts.uriResolver, baseId, schema.$ref);
        env = resolveSchema.call(this, root, $ref);
      }
      const { schemaId } = this.opts;
      env = env || new SchemaEnv({ schema, schemaId, root, baseId });
      if (env.schema !== env.root.schema)
        return env;
      return void 0;
    }
  }
});

// node_modules/ajv/dist/refs/data.json
var require_data = __commonJS({
  "node_modules/ajv/dist/refs/data.json"(exports, module) {
    module.exports = {
      $id: "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#",
      description: "Meta-schema for $data reference (JSON AnySchema extension proposal)",
      type: "object",
      required: ["$data"],
      properties: {
        $data: {
          type: "string",
          anyOf: [{ format: "relative-json-pointer" }, { format: "json-pointer" }]
        }
      },
      additionalProperties: false
    };
  }
});

// node_modules/fast-uri/lib/utils.js
var require_utils = __commonJS({
  "node_modules/fast-uri/lib/utils.js"(exports, module) {
    "use strict";
    var isUUID = RegExp.prototype.test.bind(/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/iu);
    var isIPv4 = RegExp.prototype.test.bind(/^(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)$/u);
    var isPort = RegExp.prototype.test.bind(/^\d*$/u);
    var isHexPair = RegExp.prototype.test.bind(/^[\da-f]{2}$/iu);
    var isUnreserved = RegExp.prototype.test.bind(/^[\da-z\-._~]$/iu);
    var isPathCharacter = RegExp.prototype.test.bind(/^[A-Za-z0-9\-._~!$&'()*+,;=:@/]$/u);
    var isQueryFragmentCharacter = RegExp.prototype.test.bind(/^[A-Za-z0-9\-._~!$&'()*+,;=:@/?]$/u);
    var isUserinfoCharacter = RegExp.prototype.test.bind(/^[A-Za-z0-9\-._~!$&'()*+,;=:]$/u);
    var BYTE_HEX = new Array(256);
    {
      const HEX_DIGITS = "0123456789ABCDEF";
      for (let i = 0; i < 256; i++) {
        BYTE_HEX[i] = "%" + HEX_DIGITS[i >> 4] + HEX_DIGITS[i & 15];
      }
    }
    function percentEncodeNonAscii(cp) {
      if (cp < 2048) {
        return BYTE_HEX[192 | cp >> 6] + BYTE_HEX[128 | cp & 63];
      }
      if (cp < 65536) {
        return BYTE_HEX[224 | cp >> 12] + BYTE_HEX[128 | cp >> 6 & 63] + BYTE_HEX[128 | cp & 63];
      }
      return BYTE_HEX[240 | cp >> 18] + BYTE_HEX[128 | cp >> 12 & 63] + BYTE_HEX[128 | cp >> 6 & 63] + BYTE_HEX[128 | cp & 63];
    }
    function stringArrayToHexStripped(input) {
      let acc = "";
      let code = 0;
      let i = 0;
      for (i = 0; i < input.length; i++) {
        code = input[i].charCodeAt(0);
        if (code === 48) {
          continue;
        }
        if (!(code >= 48 && code <= 57 || code >= 65 && code <= 70 || code >= 97 && code <= 102)) {
          return "";
        }
        acc += input[i];
        break;
      }
      for (i += 1; i < input.length; i++) {
        code = input[i].charCodeAt(0);
        if (!(code >= 48 && code <= 57 || code >= 65 && code <= 70 || code >= 97 && code <= 102)) {
          return "";
        }
        acc += input[i];
      }
      return acc;
    }
    var isHextet = RegExp.prototype.test.bind(/^[\dA-Fa-f]{1,4}$/);
    var isIPvFuture = RegExp.prototype.test.bind(/^[vV][\dA-Fa-f]+\.[A-Za-z\d\-._~!$&'()*+,;=:]+$/);
    var isZoneCharacter = RegExp.prototype.test.bind(/^[A-Za-z\d\-._~]$/);
    var nonSimpleDomain = RegExp.prototype.test.bind(/[^!"$&'()*+,\-.;=_`a-z{}~]/u);
    function isZoneIdentifier(zone) {
      if (zone.length === 0) return false;
      for (let i = 0; i < zone.length; i++) {
        if (isZoneCharacter(zone[i])) continue;
        if (zone[i] === "%" && i + 2 < zone.length && isHexPair(zone.slice(i + 1, i + 3))) {
          i += 2;
          continue;
        }
        return false;
      }
      return true;
    }
    function compressIPv6ZeroRun(hextets) {
      let bestStart = -1;
      let bestLength = 0;
      let runStart = -1;
      let runLength = 0;
      for (let i = 0; i < hextets.length; i++) {
        if (hextets[i] === "0") {
          if (runStart === -1) runStart = i;
          runLength++;
          if (runLength > bestLength) {
            bestLength = runLength;
            bestStart = runStart;
          }
        } else {
          runStart = -1;
          runLength = 0;
        }
      }
      if (bestLength < 2) return hextets.join(":");
      const head = hextets.slice(0, bestStart).join(":");
      const tail = hextets.slice(bestStart + bestLength).join(":");
      return head + "::" + tail;
    }
    function normalizeIPv6Address(input) {
      const compression = input.indexOf("::");
      if (compression !== -1 && input.indexOf("::", compression + 1) !== -1) return void 0;
      const left = compression === -1 ? input.split(":") : input.slice(0, compression).split(":");
      const right = compression === -1 ? [] : input.slice(compression + 2).split(":");
      if (compression !== -1) {
        if (left.length === 1 && left[0] === "") left.length = 0;
        if (right.length === 1 && right[0] === "") right.length = 0;
      }
      const parts = left.concat(right);
      let hextetCount = 0;
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (part === "") return void 0;
        if (part.indexOf(".") !== -1) {
          if (i !== parts.length - 1 || compression !== -1 && right.length === 0 || !isIPv4(part)) return void 0;
          hextetCount += 2;
          continue;
        }
        if (!isHextet(part)) return void 0;
        parts[i] = parseInt(part, 16).toString(16);
        hextetCount++;
      }
      if (compression === -1) {
        if (hextetCount !== 8) return void 0;
        return compressIPv6ZeroRun(parts);
      }
      if (hextetCount >= 8) return void 0;
      const expanded = parts.slice(0, left.length);
      for (let i = hextetCount; i < 8; i++) expanded.push("0");
      for (let i = left.length; i < parts.length; i++) expanded.push(parts[i]);
      return compressIPv6ZeroRun(expanded);
    }
    function normalizeIPv6(host) {
      const bracketed = host[0] === "[" && host[host.length - 1] === "]";
      const hasBracket = host[0] === "[" || host[host.length - 1] === "]";
      if (hasBracket && !bracketed) return { host, isIPV6: false, error: true };
      let input = bracketed ? host.slice(1, -1) : host;
      if (bracketed && isIPvFuture(input)) {
        input = input.toLowerCase();
        return { host: `[${input}]`, escapedHost: input, isIPV6: false, isIPVFuture: true };
      }
      if (findToken(input, ":") < 2) {
        return { host, isIPV6: false, error: bracketed };
      }
      let zoneIdentifier = "";
      const zoneSeparator = input.indexOf("%");
      if (zoneSeparator !== -1) {
        const separatorLength = input.slice(zoneSeparator, zoneSeparator + 3).toLowerCase() === "%25" ? 3 : 1;
        zoneIdentifier = input.slice(zoneSeparator + separatorLength);
        if (!isZoneIdentifier(zoneIdentifier)) return { host, isIPV6: false, error: true };
        input = input.slice(0, zoneSeparator);
      }
      const address = normalizeIPv6Address(input);
      if (address === void 0) return { host, isIPV6: false, error: true };
      return {
        host: address + (zoneIdentifier ? "%" + zoneIdentifier : ""),
        escapedHost: address + (zoneIdentifier ? "%25" + zoneIdentifier : ""),
        isIPV6: true
      };
    }
    function findToken(str2, token) {
      let ind = 0;
      for (let i = 0; i < str2.length; i++) {
        if (str2[i] === token) ind++;
      }
      return ind;
    }
    function removeDotSegments(path2) {
      let input = path2;
      const output = [];
      let nextSlash = -1;
      let len = 0;
      while (len = input.length) {
        if (len === 1) {
          if (input === ".") {
            break;
          } else if (input === "/") {
            output.push("/");
            break;
          } else {
            output.push(input);
            break;
          }
        } else if (len === 2) {
          if (input[0] === ".") {
            if (input[1] === ".") {
              break;
            } else if (input[1] === "/") {
              input = input.slice(2);
              continue;
            }
          } else if (input[0] === "/") {
            if (input[1] === "." || input[1] === "/") {
              output.push("/");
              break;
            }
          }
        } else if (len === 3) {
          if (input === "/..") {
            if (output.length !== 0) {
              output.pop();
            }
            output.push("/");
            break;
          }
        }
        if (input[0] === ".") {
          if (input[1] === ".") {
            if (input[2] === "/") {
              input = input.slice(3);
              continue;
            }
          } else if (input[1] === "/") {
            input = input.slice(2);
            continue;
          }
        } else if (input[0] === "/") {
          if (input[1] === ".") {
            if (input[2] === "/") {
              input = input.slice(2);
              continue;
            } else if (input[2] === ".") {
              if (input[3] === "/") {
                input = input.slice(3);
                if (output.length !== 0) {
                  output.pop();
                }
                continue;
              }
            }
          }
        }
        if ((nextSlash = input.indexOf("/", 1)) === -1) {
          output.push(input);
          break;
        } else {
          output.push(input.slice(0, nextSlash));
          input = input.slice(nextSlash);
        }
      }
      return output.join("");
    }
    function removeDotSegmentsRelative(path2) {
      if (path2 === "" || path2[0] === "/") {
        return removeDotSegments(path2);
      }
      const segments = path2.split("/");
      const last = segments.length - 1;
      const output = [];
      let trailingDirectory = false;
      for (let i = 0; i <= last; i++) {
        const segment = segments[i];
        if (segment === "." || segment === "..") {
          if (segment === "..") {
            if (output.length !== 0 && output[output.length - 1] !== "..") {
              output.pop();
            } else {
              output.push("..");
            }
          }
          trailingDirectory = i === last;
        } else {
          output.push(segment);
        }
      }
      if (trailingDirectory && output[output.length - 1] !== "..") {
        output.push("");
      }
      if (output.length === 0 || output[0] === "" || output[0].includes(":")) {
        output.unshift(".");
      }
      return output.join("/");
    }
    var HOST_DELIMS = { "@": "%40", "/": "%2F", "?": "%3F", "#": "%23", ":": "%3A" };
    var HOST_DELIM_RE = /[@/?#:]/g;
    var HOST_DELIM_NO_COLON_RE = /[@/?#]/g;
    function reescapeHostDelimiters(host, isIP2) {
      const re = isIP2 ? HOST_DELIM_NO_COLON_RE : HOST_DELIM_RE;
      re.lastIndex = 0;
      return host.replace(re, (ch) => HOST_DELIMS[ch]);
    }
    function normalizePercentEncoding(input, decodeUnreserved = false) {
      if (input.indexOf("%") === -1) {
        return input;
      }
      let output = "";
      for (let i = 0; i < input.length; i++) {
        if (input[i] === "%" && i + 2 < input.length) {
          const hex = input.slice(i + 1, i + 3);
          if (isHexPair(hex)) {
            const normalizedHex = hex.toUpperCase();
            const decoded = String.fromCharCode(parseInt(normalizedHex, 16));
            if (decodeUnreserved && isUnreserved(decoded)) {
              output += decoded;
            } else {
              output += "%" + normalizedHex;
            }
            i += 2;
            continue;
          }
        }
        output += input[i];
      }
      return output;
    }
    function normalizePathEncoding(input) {
      let output = "";
      for (let i = 0; i < input.length; i++) {
        const ch = input[i];
        if (ch === "%" && i + 2 < input.length) {
          const hex = input.slice(i + 1, i + 3);
          if (isHexPair(hex)) {
            const normalizedHex = hex.toUpperCase();
            const decoded = String.fromCharCode(parseInt(normalizedHex, 16));
            if (decoded !== "." && isUnreserved(decoded)) {
              output += decoded;
            } else {
              output += "%" + normalizedHex;
            }
            i += 2;
            continue;
          }
        }
        if (isPathCharacter(ch)) {
          output += ch;
        } else {
          const code = input.charCodeAt(i);
          if (code < 128) {
            output += isEscapeSafe(code) ? ch : BYTE_HEX[code];
          } else if (code < 55296 || code > 57343) {
            output += percentEncodeNonAscii(code);
          } else if (code <= 56319 && i + 1 < input.length) {
            const low = input.charCodeAt(i + 1);
            if (low >= 56320 && low <= 57343) {
              output += percentEncodeNonAscii(65536 + (code - 55296 << 10) + (low - 56320));
              i++;
            } else {
              output += percentEncodeNonAscii(65533);
            }
          } else {
            output += percentEncodeNonAscii(65533);
          }
        }
      }
      return output;
    }
    function serializePathEncoding(input, pathNoScheme = false) {
      let output = "";
      let firstSegment = pathNoScheme && input[0] !== "/";
      for (let i = 0; i < input.length; i++) {
        const ch = input[i];
        if (ch === "%" && i + 2 < input.length) {
          const hex = input.slice(i + 1, i + 3);
          if (isHexPair(hex)) {
            output += "%" + hex.toUpperCase();
            i += 2;
            continue;
          }
        }
        if (ch === "/") {
          firstSegment = false;
        }
        if (isPathCharacter(ch) && (ch !== ":" || !firstSegment)) {
          output += ch;
        } else {
          const code = input.charCodeAt(i);
          if (code < 128) {
            output += BYTE_HEX[code];
          } else if (code < 55296 || code > 57343) {
            output += percentEncodeNonAscii(code);
          } else if (code <= 56319 && i + 1 < input.length) {
            const low = input.charCodeAt(i + 1);
            if (low >= 56320 && low <= 57343) {
              output += percentEncodeNonAscii(65536 + (code - 55296 << 10) + (low - 56320));
              i++;
            } else {
              output += percentEncodeNonAscii(65533);
            }
          } else {
            output += percentEncodeNonAscii(65533);
          }
        }
      }
      return output;
    }
    function encodeComponent(input, isAllowed) {
      let output = "";
      for (let i = 0; i < input.length; i++) {
        const ch = input[i];
        if (ch === "%" && i + 2 < input.length) {
          const hex = input.slice(i + 1, i + 3);
          if (isHexPair(hex)) {
            output += "%" + hex.toUpperCase();
            i += 2;
            continue;
          }
        }
        if (isAllowed(ch)) {
          output += ch;
        } else {
          const code = input.charCodeAt(i);
          if (code < 128) {
            output += BYTE_HEX[code];
          } else if (code < 55296 || code > 57343) {
            output += percentEncodeNonAscii(code);
          } else if (code <= 56319 && i + 1 < input.length) {
            const low = input.charCodeAt(i + 1);
            if (low >= 56320 && low <= 57343) {
              output += percentEncodeNonAscii(65536 + (code - 55296 << 10) + (low - 56320));
              i++;
            } else {
              output += percentEncodeNonAscii(65533);
            }
          } else {
            output += percentEncodeNonAscii(65533);
          }
        }
      }
      return output;
    }
    function encodeUserinfo(input) {
      return encodeComponent(input, isUserinfoCharacter);
    }
    function encodeQuery(input) {
      return encodeComponent(input, isQueryFragmentCharacter);
    }
    function encodeFragment(input) {
      return encodeComponent(input, isQueryFragmentCharacter);
    }
    function isEscapeSafe(cp) {
      return cp >= 48 && cp <= 57 || cp >= 65 && cp <= 90 || cp >= 97 && cp <= 122 || cp === 42 || cp === 43 || cp === 45 || cp === 46 || cp === 47 || cp === 64 || cp === 95;
    }
    function normalizeQueryFragmentEncoding(input) {
      let output = "";
      for (let i = 0; i < input.length; i++) {
        const ch = input[i];
        if (ch === "%" && i + 2 < input.length) {
          const hex = input.slice(i + 1, i + 3);
          if (isHexPair(hex)) {
            const normalizedHex = hex.toUpperCase();
            const decoded = String.fromCharCode(parseInt(normalizedHex, 16));
            if (isUnreserved(decoded)) {
              output += decoded;
            } else {
              output += "%" + normalizedHex;
            }
            i += 2;
            continue;
          }
        }
        if (isQueryFragmentCharacter(ch)) {
          output += ch;
        } else {
          const code = input.charCodeAt(i);
          if (code < 128) {
            output += isEscapeSafe(code) ? ch : BYTE_HEX[code];
          } else if (code < 55296 || code > 57343) {
            output += percentEncodeNonAscii(code);
          } else if (code <= 56319 && i + 1 < input.length) {
            const low = input.charCodeAt(i + 1);
            if (low >= 56320 && low <= 57343) {
              output += percentEncodeNonAscii(65536 + (code - 55296 << 10) + (low - 56320));
              i++;
            } else {
              output += percentEncodeNonAscii(65533);
            }
          } else {
            output += percentEncodeNonAscii(65533);
          }
        }
      }
      return output;
    }
    function escapePreservingEscapes(input) {
      let output = "";
      for (let i = 0; i < input.length; i++) {
        if (input[i] === "%" && i + 2 < input.length) {
          const hex = input.slice(i + 1, i + 3);
          if (isHexPair(hex)) {
            output += "%" + hex.toUpperCase();
            i += 2;
            continue;
          }
        }
        output += escape(input[i]);
      }
      return output;
    }
    function recomposeAuthority(component) {
      const uriTokens = [];
      if (component.userinfo !== void 0) {
        uriTokens.push(encodeUserinfo(component.userinfo));
        uriTokens.push("@");
      }
      if (component.host !== void 0) {
        let host = component.host;
        if (!isIPv4(host)) {
          let ipV6res = normalizeIPv6(host);
          if (ipV6res.isIPV6 !== true && ipV6res.isIPVFuture !== true) {
            host = normalizePercentEncoding(host, true);
            ipV6res = normalizeIPv6(host);
          }
          if (ipV6res.isIPV6 === true || ipV6res.isIPVFuture === true) {
            host = `[${ipV6res.escapedHost}]`;
          } else {
            host = reescapeHostDelimiters(host, false);
          }
        }
        uriTokens.push(host);
      }
      if (typeof component.port === "number" || typeof component.port === "string") {
        const port = String(component.port);
        if (!isPort(port)) {
          throw new TypeError("URI port is malformed.");
        }
        uriTokens.push(":");
        uriTokens.push(port);
      }
      return uriTokens.length ? uriTokens.join("") : void 0;
    }
    module.exports = {
      nonSimpleDomain,
      recomposeAuthority,
      reescapeHostDelimiters,
      normalizePercentEncoding,
      normalizePathEncoding,
      serializePathEncoding,
      normalizeQueryFragmentEncoding,
      encodeUserinfo,
      encodeQuery,
      encodeFragment,
      escapePreservingEscapes,
      removeDotSegments,
      removeDotSegmentsRelative,
      isIPv4,
      isUUID,
      normalizeIPv6,
      stringArrayToHexStripped
    };
  }
});

// node_modules/fast-uri/lib/schemes.js
var require_schemes = __commonJS({
  "node_modules/fast-uri/lib/schemes.js"(exports, module) {
    "use strict";
    var { isUUID } = require_utils();
    var URN_REG = /^([\da-z][\d\-a-z]{0,31}):((?:[\w!$'()*+,\-./:;=@]|%[\da-f]{2})+)$/iu;
    var supportedSchemeNames = (
      /** @type {const} */
      [
        "http",
        "https",
        "ws",
        "wss",
        "urn",
        "urn:uuid"
      ]
    );
    function isValidSchemeName(name) {
      return supportedSchemeNames.indexOf(
        /** @type {*} */
        name
      ) !== -1;
    }
    function wsIsSecure(wsComponent) {
      if (wsComponent.secure === true) {
        return true;
      } else if (wsComponent.secure === false) {
        return false;
      } else if (wsComponent.scheme) {
        return wsComponent.scheme.length === 3 && (wsComponent.scheme[0] === "w" || wsComponent.scheme[0] === "W") && (wsComponent.scheme[1] === "s" || wsComponent.scheme[1] === "S") && (wsComponent.scheme[2] === "s" || wsComponent.scheme[2] === "S");
      } else {
        return false;
      }
    }
    function httpParse(component) {
      if (!component.host) {
        component.error = component.error || "HTTP URIs must have a host.";
      }
      return component;
    }
    function httpSerialize(component) {
      const secure = String(component.scheme).toLowerCase() === "https";
      if (component.port === (secure ? 443 : 80) || component.port === "") {
        component.port = void 0;
      }
      if (!component.path) {
        component.path = "/";
      }
      return component;
    }
    function wsParse(wsComponent) {
      wsComponent.secure = wsIsSecure(wsComponent);
      wsComponent.resourceName = (wsComponent.path || "/") + (wsComponent.query ? "?" + wsComponent.query : "");
      wsComponent.path = void 0;
      wsComponent.query = void 0;
      return wsComponent;
    }
    function wsSerialize(wsComponent) {
      if (wsComponent.port === (wsIsSecure(wsComponent) ? 443 : 80) || wsComponent.port === "") {
        wsComponent.port = void 0;
      }
      if (typeof wsComponent.secure === "boolean") {
        wsComponent.scheme = wsComponent.secure ? "wss" : "ws";
        wsComponent.secure = void 0;
      }
      if (wsComponent.resourceName) {
        const queryIndex = wsComponent.resourceName.indexOf("?");
        const path2 = queryIndex === -1 ? wsComponent.resourceName : wsComponent.resourceName.slice(0, queryIndex);
        wsComponent.path = path2 && path2 !== "/" ? path2 : void 0;
        wsComponent.query = queryIndex === -1 ? void 0 : wsComponent.resourceName.slice(queryIndex + 1);
        wsComponent.resourceName = void 0;
      }
      wsComponent.fragment = void 0;
      return wsComponent;
    }
    function urnParse(urnComponent, options) {
      if (!urnComponent.path) {
        urnComponent.error = "URN can not be parsed";
        return urnComponent;
      }
      const matches = urnComponent.path.match(URN_REG);
      if (matches && matches[0] === urnComponent.path) {
        const scheme = options.scheme || urnComponent.scheme || "urn";
        urnComponent.nid = matches[1].toLowerCase();
        urnComponent.nss = matches[2];
        const urnScheme = `${scheme}:${options.nid || urnComponent.nid}`;
        const schemeHandler = getSchemeHandler(urnScheme);
        urnComponent.path = void 0;
        if (schemeHandler) {
          urnComponent = schemeHandler.parse(urnComponent, options);
        }
      } else {
        urnComponent.error = urnComponent.error || "URN can not be parsed.";
      }
      return urnComponent;
    }
    function urnSerialize(urnComponent, options) {
      if (urnComponent.nid === void 0) {
        throw new Error("URN without nid cannot be serialized");
      }
      const scheme = options.scheme || urnComponent.scheme || "urn";
      const nid = urnComponent.nid.toLowerCase();
      const urnScheme = `${scheme}:${options.nid || nid}`;
      const schemeHandler = getSchemeHandler(urnScheme);
      if (schemeHandler) {
        urnComponent = schemeHandler.serialize(urnComponent, options);
      }
      const uriComponent = urnComponent;
      const nss = urnComponent.nss;
      uriComponent.path = `${nid || options.nid}:${nss}`;
      options.skipEscape = true;
      return uriComponent;
    }
    function urnuuidParse(urnComponent, options) {
      const uuidComponent = urnComponent;
      uuidComponent.uuid = uuidComponent.nss;
      uuidComponent.nss = void 0;
      if (!options.tolerant && (!uuidComponent.uuid || !isUUID(uuidComponent.uuid))) {
        uuidComponent.error = uuidComponent.error || "UUID is not valid.";
      }
      return uuidComponent;
    }
    function urnuuidSerialize(uuidComponent) {
      const urnComponent = uuidComponent;
      urnComponent.nss = (uuidComponent.uuid || "").toLowerCase();
      return urnComponent;
    }
    var http = (
      /** @type {SchemeHandler} */
      {
        scheme: "http",
        domainHost: true,
        parse: httpParse,
        serialize: httpSerialize
      }
    );
    var https = (
      /** @type {SchemeHandler} */
      {
        scheme: "https",
        domainHost: http.domainHost,
        parse: httpParse,
        serialize: httpSerialize
      }
    );
    var ws = (
      /** @type {SchemeHandler} */
      {
        scheme: "ws",
        domainHost: true,
        parse: wsParse,
        serialize: wsSerialize
      }
    );
    var wss = (
      /** @type {SchemeHandler} */
      {
        scheme: "wss",
        domainHost: ws.domainHost,
        parse: ws.parse,
        serialize: ws.serialize
      }
    );
    var urn = (
      /** @type {SchemeHandler} */
      {
        scheme: "urn",
        parse: urnParse,
        serialize: urnSerialize,
        skipNormalize: true
      }
    );
    var urnuuid = (
      /** @type {SchemeHandler} */
      {
        scheme: "urn:uuid",
        parse: urnuuidParse,
        serialize: urnuuidSerialize,
        skipNormalize: true
      }
    );
    var SCHEMES = (
      /** @type {Record<SchemeName, SchemeHandler>} */
      {
        http,
        https,
        ws,
        wss,
        urn,
        "urn:uuid": urnuuid
      }
    );
    Object.setPrototypeOf(SCHEMES, null);
    function getSchemeHandler(scheme) {
      return scheme && (SCHEMES[
        /** @type {SchemeName} */
        scheme
      ] || SCHEMES[
        /** @type {SchemeName} */
        scheme.toLowerCase()
      ]) || void 0;
    }
    module.exports = {
      wsIsSecure,
      SCHEMES,
      isValidSchemeName,
      getSchemeHandler
    };
  }
});

// node_modules/fast-uri/index.js
var require_fast_uri = __commonJS({
  "node_modules/fast-uri/index.js"(exports, module) {
    "use strict";
    var { normalizeIPv6, removeDotSegments, removeDotSegmentsRelative, recomposeAuthority, normalizePercentEncoding, normalizePathEncoding, serializePathEncoding, normalizeQueryFragmentEncoding, encodeQuery, encodeFragment, reescapeHostDelimiters, isIPv4, nonSimpleDomain } = require_utils();
    var { SCHEMES, getSchemeHandler } = require_schemes();
    var VALID_SCHEME = /^[A-Za-z][A-Za-z0-9+.-]*$/u;
    var MALFORMED_SCHEME_ERROR = "URI scheme is malformed.";
    var MALFORMED_HOST_ERROR = "URI host is malformed.";
    var FORBIDDEN_DOMAIN_HOST_CHARACTER = /[\0-\x20"#/:<>?@[\\\]^`{|}\x7F]/u;
    function validateScheme(scheme) {
      const stringScheme = String(scheme);
      if (!VALID_SCHEME.test(stringScheme)) {
        throw new TypeError(MALFORMED_SCHEME_ERROR);
      }
      return stringScheme;
    }
    function normalize(uri, options) {
      if (typeof uri === "string") {
        uri = /** @type {T} */
        normalizeString(uri, options);
      } else if (typeof uri === "object") {
        uri = /** @type {T} */
        parse(serialize(uri, options), options);
      }
      return uri;
    }
    function resolve2(baseURI, relativeURI, options) {
      const schemelessOptions = options ? Object.assign({ scheme: "null" }, options) : { scheme: "null" };
      const {
        parsed: baseParsed,
        malformedAuthorityOrPort: baseMalformed,
        malformedPercentEncoding: baseMalformedPercentEncoding,
        malformedSchemeSpecific: baseMalformedSchemeSpecific,
        malformedHost: baseMalformedHost,
        malformedScheme: baseMalformedScheme
      } = parseWithStatus(baseURI, schemelessOptions);
      const {
        parsed: relativeParsed,
        malformedAuthorityOrPort: relativeMalformed,
        malformedPercentEncoding: relativeMalformedPercentEncoding,
        malformedSchemeSpecific: relativeMalformedSchemeSpecific,
        malformedHost: relativeMalformedHost,
        malformedScheme: relativeMalformedScheme
      } = parseWithStatus(relativeURI, schemelessOptions);
      if (baseMalformed || relativeMalformed || baseMalformedPercentEncoding || relativeMalformedPercentEncoding || baseMalformedSchemeSpecific || relativeMalformedSchemeSpecific || baseMalformedHost || relativeMalformedHost || baseMalformedScheme || relativeMalformedScheme) {
        throw new Error(baseParsed.error || relativeParsed.error || "URI is malformed.");
      }
      const resolved = resolveComponent(baseParsed, relativeParsed, schemelessOptions, true);
      const resolvedSchemeHandler = getSchemeHandler(options && options.scheme || resolved.scheme);
      const resolvedHost = resolved.host;
      const resolvedHostIsIP = resolvedHost !== void 0 && resolvedHost !== "" && (isIPv4(resolvedHost) || normalizeIPv6(resolvedHost).isIPV6);
      if (hasForbiddenDomainHost(resolved, options || {}, resolvedSchemeHandler, resolvedHostIsIP)) {
        throw new Error(MALFORMED_HOST_ERROR);
      }
      canonicalizeHost(resolved, options || {}, resolvedSchemeHandler, resolvedHostIsIP);
      const encodedASCIIHost = resolvedHost && resolvedHost.indexOf("%") !== -1 && !new RegExp("\\P{ASCII}", "u").test(resolvedHost);
      if (resolved.error && !encodedASCIIHost) {
        throw new Error(resolved.error);
      }
      schemelessOptions.skipEscape = true;
      return serialize(resolved, schemelessOptions);
    }
    function resolveComponent(base, relative, options, skipNormalization) {
      const target = {};
      if (!skipNormalization) {
        base = parse(serialize(base, options), options);
        relative = parse(serialize(relative, options), options);
      }
      options = options || {};
      if (!options.tolerant && relative.scheme) {
        target.scheme = relative.scheme;
        target.userinfo = relative.userinfo;
        target.host = relative.host;
        target.port = relative.port;
        target.path = removeDotSegments(relative.path || "");
        target.query = relative.query;
      } else {
        if (relative.userinfo !== void 0 || relative.host !== void 0 || relative.port !== void 0) {
          target.userinfo = relative.userinfo;
          target.host = relative.host;
          target.port = relative.port;
          target.path = removeDotSegments(relative.path || "");
          target.query = relative.query;
        } else {
          if (!relative.path) {
            target.path = base.path;
            if (relative.query !== void 0) {
              target.query = relative.query;
            } else {
              target.query = base.query;
            }
          } else {
            if (relative.path[0] === "/") {
              target.path = removeDotSegments(relative.path);
            } else {
              const baseHasAuthority = base.userinfo !== void 0 || base.host !== void 0 || base.port !== void 0;
              if (baseHasAuthority && !base.path) {
                target.path = "/" + relative.path;
              } else if (!base.path) {
                target.path = relative.path;
              } else {
                target.path = base.path.slice(0, base.path.lastIndexOf("/") + 1) + relative.path;
              }
              target.path = base.scheme === void 0 && !baseHasAuthority && target.path[0] !== "/" ? removeDotSegmentsRelative(target.path) : removeDotSegments(target.path);
            }
            target.query = relative.query;
          }
          target.userinfo = base.userinfo;
          target.host = base.host;
          target.port = base.port;
        }
        target.scheme = base.scheme;
      }
      target.fragment = relative.fragment;
      return target;
    }
    function equal(uriA, uriB, options) {
      const normalizedA = normalizeComparableURI(uriA, options);
      const normalizedB = normalizeComparableURI(uriB, options);
      return normalizedA !== void 0 && normalizedB !== void 0 && normalizedA === normalizedB;
    }
    function serialize(cmpts, opts) {
      const component = {
        host: cmpts.host,
        scheme: cmpts.scheme,
        userinfo: cmpts.userinfo,
        port: cmpts.port,
        path: cmpts.path,
        query: cmpts.query,
        nid: cmpts.nid,
        nss: cmpts.nss,
        uuid: cmpts.uuid,
        fragment: cmpts.fragment,
        reference: cmpts.reference,
        resourceName: cmpts.resourceName,
        secure: cmpts.secure,
        error: ""
      };
      const options = Object.assign({}, opts);
      const uriTokens = [];
      if (component.scheme) {
        component.scheme = validateScheme(component.scheme);
      }
      const schemeHandler = getSchemeHandler(options.scheme || component.scheme);
      if (schemeHandler && schemeHandler.serialize) schemeHandler.serialize(component, options);
      const hasAuthority = component.userinfo !== void 0 || component.host !== void 0 || component.port !== void 0;
      const schemelessReference = (component.scheme === void 0 || options.reference === "suffix") && !hasAuthority;
      const pathNoScheme = !options.skipEscape && schemelessReference;
      if (component.path !== void 0) {
        if (!options.skipEscape) {
          component.path = serializePathEncoding(component.path, pathNoScheme);
        } else {
          component.path = normalizePercentEncoding(component.path);
        }
      }
      if (options.reference !== "suffix" && component.scheme) {
        component.scheme = validateScheme(component.scheme);
        uriTokens.push(component.scheme, ":");
      }
      const authority = recomposeAuthority(component);
      if (authority !== void 0) {
        if (options.reference !== "suffix") {
          uriTokens.push("//");
        }
        uriTokens.push(authority);
        if (component.path && component.path[0] !== "/") {
          uriTokens.push("/");
        }
      }
      if (component.path !== void 0) {
        let s = component.path;
        if (!options.absolutePath && (!schemeHandler || !schemeHandler.absolutePath)) {
          s = schemelessReference && s[0] !== "/" ? removeDotSegmentsRelative(s) : removeDotSegments(s);
        }
        if (schemelessReference) {
          s = serializePathEncoding(s, true);
        }
        if (authority === void 0 && s[0] === "/" && s[1] === "/") {
          s = "/%2F" + s.slice(2);
        }
        uriTokens.push(s);
      }
      if (component.query !== void 0) {
        uriTokens.push("?", encodeQuery(component.query));
      }
      if (component.fragment !== void 0) {
        uriTokens.push("#", encodeFragment(component.fragment));
      }
      return uriTokens.join("");
    }
    var URI_PARSE = /^(?:([^#/:?]+):)?(?:\/\/((?:([^#/?@]*)@)?(\[[^#/?\]]+\]|[^#/:?]*)(?::(\d*))?))?([^#?]*)(?:\?([^#]*))?(?:#((?:.|[\n\r])*))?/u;
    var AUTHORITY_PREFIX = /^(?:[^#/:?]+:)?\/\/([^/?#]*)/;
    var AUTHORITY_INTRODUCER_REGION = /^(?:[^#/:?]+:)?([/\\\t\n\r]*)/;
    function getParseError(parsed, matches) {
      if (matches[2] !== void 0 && parsed.path && parsed.path[0] !== "/") {
        return 'URI path must start with "/" when authority is present.';
      }
      if (typeof parsed.port === "number" && (parsed.port < 0 || parsed.port > 65535)) {
        return "URI port is malformed.";
      }
      return void 0;
    }
    function hasMalformedPercentEncoding(component) {
      if (component === void 0) return false;
      let percent = component.indexOf("%");
      while (percent !== -1) {
        if (percent + 2 >= component.length || !/^[\da-f]{2}$/iu.test(component.slice(percent + 1, percent + 3))) {
          return true;
        }
        percent = component.indexOf("%", percent + 3);
      }
      return false;
    }
    function isIPLiteral(host) {
      return host[0] === "[" && host[host.length - 1] === "]";
    }
    function hasMalformedComponentPercentEncoding(matches) {
      const host = matches[4];
      return hasMalformedPercentEncoding(matches[3]) || host !== void 0 && !isIPLiteral(host) && hasMalformedPercentEncoding(host) || hasMalformedPercentEncoding(matches[6]) || hasMalformedPercentEncoding(matches[7]) || hasMalformedPercentEncoding(matches[8]);
    }
    function canonicalizeHost(parsed, options, schemeHandler, isIP2) {
      if (hasForbiddenDomainHost(parsed, options, schemeHandler, isIP2)) {
        parsed.error = parsed.error || MALFORMED_HOST_ERROR;
        return true;
      }
      if (!options.unicodeSupport && (!schemeHandler || !schemeHandler.unicodeSupport) && parsed.host && !isIPLiteral(parsed.host) && (options.domainHost || schemeHandler && schemeHandler.domainHost) && isIP2 === false && nonSimpleDomain(parsed.host)) {
        let url;
        try {
          url = new URL("http://" + parsed.host);
        } catch (e) {
          parsed.error = parsed.error || "Host's domain name can not be converted to ASCII: " + e;
          return true;
        }
        if (!isHostOnlyURL(url)) {
          parsed.error = parsed.error || MALFORMED_HOST_ERROR;
          return true;
        }
        parsed.host = url.hostname;
      }
      return false;
    }
    function hasForbiddenDomainHost(parsed, options, schemeHandler, isIP2) {
      return Boolean(
        parsed.host && isIP2 === false && !isIPLiteral(parsed.host) && (options.domainHost || schemeHandler && schemeHandler.domainHost) && FORBIDDEN_DOMAIN_HOST_CHARACTER.test(parsed.host)
      );
    }
    function isHostOnlyURL(url) {
      return url.username === "" && url.password === "" && url.port === "" && url.pathname === "/" && url.search === "" && url.hash === "" && url.hostname !== "";
    }
    function parseWithStatus(uri, opts) {
      const options = Object.assign({}, opts);
      const parsed = {
        scheme: void 0,
        userinfo: void 0,
        host: "",
        port: void 0,
        path: "",
        query: void 0,
        fragment: void 0
      };
      let malformedAuthorityOrPort = false;
      let malformedPercentEncoding = false;
      let malformedSchemeSpecific = false;
      let malformedHost = false;
      let malformedIPLiteral = false;
      let malformedScheme = false;
      let isIP2 = false;
      if (options.reference === "suffix") {
        if (options.scheme) {
          uri = options.scheme + ":" + uri;
        } else {
          uri = "//" + uri;
        }
      }
      const authorityMatch = uri.match(AUTHORITY_PREFIX);
      if (authorityMatch !== null && authorityMatch[1].indexOf("\\") !== -1) {
        parsed.error = "URI authority must not contain a literal backslash.";
        malformedAuthorityOrPort = true;
      }
      const introducerMatch = uri.match(AUTHORITY_INTRODUCER_REGION);
      if (introducerMatch !== null) {
        const region = introducerMatch[1];
        const normalizedRegion = region.replace(/[\t\n\r]/g, "");
        if (normalizedRegion.length >= 2) {
          if (normalizedRegion.slice(0, 2) !== "//") {
            parsed.error = parsed.error || "URI authority must not contain a literal backslash.";
            malformedAuthorityOrPort = true;
          } else if (region.length !== normalizedRegion.length) {
            parsed.error = parsed.error || "URI authority introducer must not contain whitespace.";
            malformedAuthorityOrPort = true;
          }
        }
      }
      const matches = uri.match(URI_PARSE);
      if (matches) {
        parsed.scheme = matches[1];
        parsed.userinfo = matches[3];
        parsed.host = matches[4];
        parsed.port = parseInt(matches[5], 10);
        parsed.path = matches[6] || "";
        parsed.query = matches[7];
        parsed.fragment = matches[8];
        if (parsed.scheme !== void 0) {
          if (VALID_SCHEME.test(parsed.scheme)) {
            parsed.scheme = parsed.scheme.toLowerCase();
          } else {
            parsed.error = parsed.error || MALFORMED_SCHEME_ERROR;
            malformedScheme = true;
          }
        }
        malformedPercentEncoding = hasMalformedComponentPercentEncoding(matches);
        if (malformedPercentEncoding) {
          parsed.error = parsed.error || "URI contains malformed percent-encoding.";
        }
        if (isNaN(parsed.port)) {
          parsed.port = matches[5];
        }
        const parseError = getParseError(parsed, matches);
        if (parseError !== void 0) {
          parsed.error = parsed.error || parseError;
          malformedAuthorityOrPort = true;
        }
        if (parsed.host) {
          const ipv4result = isIPv4(parsed.host);
          if (ipv4result === false) {
            const bracketedIPLiteral = isIPLiteral(parsed.host);
            const hasIPLiteralBracket = parsed.host.indexOf("[") !== -1 || parsed.host.indexOf("]") !== -1;
            const ipv6result = normalizeIPv6(parsed.host);
            isIP2 = ipv6result.isIPV6 || ipv6result.isIPVFuture === true;
            malformedIPLiteral = hasIPLiteralBracket && (!bracketedIPLiteral || ipv6result.error === true);
            parsed.host = isIP2 ? ipv6result.host : ipv6result.host.toLowerCase();
            if (malformedIPLiteral) {
              parsed.error = parsed.error || MALFORMED_HOST_ERROR;
              malformedAuthorityOrPort = true;
            }
          } else {
            isIP2 = true;
          }
        }
        if (parsed.scheme === void 0 && parsed.userinfo === void 0 && parsed.host === void 0 && parsed.port === void 0 && parsed.query === void 0 && !parsed.path) {
          parsed.reference = "same-document";
        } else if (parsed.scheme === void 0) {
          parsed.reference = "relative";
        } else if (parsed.fragment === void 0) {
          parsed.reference = "absolute";
        } else {
          parsed.reference = "uri";
        }
        if (options.reference && options.reference !== "suffix" && options.reference !== parsed.reference) {
          parsed.error = parsed.error || "URI is not a " + options.reference + " reference.";
        }
        const schemeHandler = getSchemeHandler(options.scheme || parsed.scheme);
        if (!malformedIPLiteral) {
          malformedHost = canonicalizeHost(parsed, options, schemeHandler, isIP2);
        }
        if (uri.indexOf("%") !== -1 && parsed.host !== void 0 && !malformedIPLiteral) {
          let host = isIP2 ? parsed.host : normalizePercentEncoding(parsed.host, true);
          if (!isIP2) {
            host = normalizePercentEncoding(host.toLowerCase());
          }
          parsed.host = isIP2 || options.scheme !== "null" ? reescapeHostDelimiters(host, isIP2) : host;
        }
        if (!schemeHandler || schemeHandler && !schemeHandler.skipNormalize) {
          if (parsed.path) {
            parsed.path = normalizePathEncoding(parsed.path);
          }
          if (parsed.query) {
            parsed.query = normalizeQueryFragmentEncoding(parsed.query);
          }
          if (parsed.fragment) {
            parsed.fragment = normalizeQueryFragmentEncoding(parsed.fragment);
          }
        }
        if (schemeHandler && schemeHandler.parse) {
          schemeHandler.parse(parsed, options);
          if (schemeHandler === SCHEMES.urn && parsed.nid === void 0) {
            malformedSchemeSpecific = true;
          }
        }
      } else {
        parsed.error = parsed.error || "URI can not be parsed.";
      }
      return { parsed, malformedAuthorityOrPort, malformedPercentEncoding, malformedSchemeSpecific, malformedHost, malformedScheme };
    }
    function parse(uri, opts) {
      return parseWithStatus(uri, opts).parsed;
    }
    function normalizeString(uri, opts) {
      return normalizeStringWithStatus(uri, opts).normalized;
    }
    function normalizeStringWithStatus(uri, opts) {
      const { parsed, malformedAuthorityOrPort, malformedPercentEncoding, malformedSchemeSpecific, malformedHost, malformedScheme } = parseWithStatus(uri, opts);
      return {
        normalized: malformedAuthorityOrPort || malformedPercentEncoding || malformedSchemeSpecific || malformedHost || malformedScheme ? uri : serialize(parsed, opts),
        malformedAuthorityOrPort,
        malformedPercentEncoding,
        malformedSchemeSpecific,
        malformedHost,
        malformedScheme
      };
    }
    function normalizeComparableURI(uri, opts) {
      if (typeof uri !== "string" && typeof uri !== "object") {
        return void 0;
      }
      let value2;
      try {
        value2 = typeof uri === "string" ? uri : serialize(uri, opts);
      } catch {
        return void 0;
      }
      const { normalized, malformedAuthorityOrPort, malformedPercentEncoding, malformedSchemeSpecific, malformedHost, malformedScheme } = normalizeStringWithStatus(value2, opts);
      return malformedAuthorityOrPort || malformedPercentEncoding || malformedSchemeSpecific || malformedHost || malformedScheme ? void 0 : normalized;
    }
    var fastUri = {
      SCHEMES,
      normalize,
      resolve: resolve2,
      resolveComponent,
      equal,
      serialize,
      parse
    };
    module.exports = fastUri;
    module.exports.default = fastUri;
    module.exports.fastUri = fastUri;
  }
});

// node_modules/ajv/dist/runtime/uri.js
var require_uri = __commonJS({
  "node_modules/ajv/dist/runtime/uri.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var uri = require_fast_uri();
    uri.code = 'require("ajv/dist/runtime/uri").default';
    exports.default = uri;
  }
});

// node_modules/ajv/dist/core.js
var require_core = __commonJS({
  "node_modules/ajv/dist/core.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.CodeGen = exports.Name = exports.nil = exports.stringify = exports.str = exports._ = exports.KeywordCxt = void 0;
    var validate_1 = require_validate();
    Object.defineProperty(exports, "KeywordCxt", { enumerable: true, get: function() {
      return validate_1.KeywordCxt;
    } });
    var codegen_1 = require_codegen();
    Object.defineProperty(exports, "_", { enumerable: true, get: function() {
      return codegen_1._;
    } });
    Object.defineProperty(exports, "str", { enumerable: true, get: function() {
      return codegen_1.str;
    } });
    Object.defineProperty(exports, "stringify", { enumerable: true, get: function() {
      return codegen_1.stringify;
    } });
    Object.defineProperty(exports, "nil", { enumerable: true, get: function() {
      return codegen_1.nil;
    } });
    Object.defineProperty(exports, "Name", { enumerable: true, get: function() {
      return codegen_1.Name;
    } });
    Object.defineProperty(exports, "CodeGen", { enumerable: true, get: function() {
      return codegen_1.CodeGen;
    } });
    var validation_error_1 = require_validation_error();
    var ref_error_1 = require_ref_error();
    var rules_1 = require_rules();
    var compile_1 = require_compile();
    var codegen_2 = require_codegen();
    var resolve_1 = require_resolve();
    var dataType_1 = require_dataType();
    var util_1 = require_util();
    var $dataRefSchema = require_data();
    var uri_1 = require_uri();
    var defaultRegExp = (str2, flags) => new RegExp(str2, flags);
    defaultRegExp.code = "new RegExp";
    var META_IGNORE_OPTIONS = ["removeAdditional", "useDefaults", "coerceTypes"];
    var EXT_SCOPE_NAMES = /* @__PURE__ */ new Set([
      "validate",
      "serialize",
      "parse",
      "wrapper",
      "root",
      "schema",
      "keyword",
      "pattern",
      "formats",
      "validate$data",
      "func",
      "obj",
      "Error"
    ]);
    var removedOptions = {
      errorDataPath: "",
      format: "`validateFormats: false` can be used instead.",
      nullable: '"nullable" keyword is supported by default.',
      jsonPointers: "Deprecated jsPropertySyntax can be used instead.",
      extendRefs: "Deprecated ignoreKeywordsWithRef can be used instead.",
      missingRefs: "Pass empty schema with $id that should be ignored to ajv.addSchema.",
      processCode: "Use option `code: {process: (code, schemaEnv: object) => string}`",
      sourceCode: "Use option `code: {source: true}`",
      strictDefaults: "It is default now, see option `strict`.",
      strictKeywords: "It is default now, see option `strict`.",
      uniqueItems: '"uniqueItems" keyword is always validated.',
      unknownFormats: "Disable strict mode or pass `true` to `ajv.addFormat` (or `formats` option).",
      cache: "Map is used as cache, schema object as key.",
      serialize: "Map is used as cache, schema object as key.",
      ajvErrors: "It is default now."
    };
    var deprecatedOptions = {
      ignoreKeywordsWithRef: "",
      jsPropertySyntax: "",
      unicode: '"minLength"/"maxLength" account for unicode characters by default.'
    };
    var MAX_EXPRESSION = 200;
    function requiredOptions(o) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0;
      const s = o.strict;
      const _optz = (_a = o.code) === null || _a === void 0 ? void 0 : _a.optimize;
      const optimize = _optz === true || _optz === void 0 ? 1 : _optz || 0;
      const regExp = (_c = (_b = o.code) === null || _b === void 0 ? void 0 : _b.regExp) !== null && _c !== void 0 ? _c : defaultRegExp;
      const uriResolver = (_d = o.uriResolver) !== null && _d !== void 0 ? _d : uri_1.default;
      return {
        strictSchema: (_f = (_e = o.strictSchema) !== null && _e !== void 0 ? _e : s) !== null && _f !== void 0 ? _f : true,
        strictNumbers: (_h = (_g = o.strictNumbers) !== null && _g !== void 0 ? _g : s) !== null && _h !== void 0 ? _h : true,
        strictTypes: (_k = (_j = o.strictTypes) !== null && _j !== void 0 ? _j : s) !== null && _k !== void 0 ? _k : "log",
        strictTuples: (_m = (_l = o.strictTuples) !== null && _l !== void 0 ? _l : s) !== null && _m !== void 0 ? _m : "log",
        strictRequired: (_p = (_o = o.strictRequired) !== null && _o !== void 0 ? _o : s) !== null && _p !== void 0 ? _p : false,
        code: o.code ? { ...o.code, optimize, regExp } : { optimize, regExp },
        loopRequired: (_q = o.loopRequired) !== null && _q !== void 0 ? _q : MAX_EXPRESSION,
        loopEnum: (_r = o.loopEnum) !== null && _r !== void 0 ? _r : MAX_EXPRESSION,
        meta: (_s = o.meta) !== null && _s !== void 0 ? _s : true,
        messages: (_t = o.messages) !== null && _t !== void 0 ? _t : true,
        inlineRefs: (_u = o.inlineRefs) !== null && _u !== void 0 ? _u : true,
        schemaId: (_v = o.schemaId) !== null && _v !== void 0 ? _v : "$id",
        addUsedSchema: (_w = o.addUsedSchema) !== null && _w !== void 0 ? _w : true,
        validateSchema: (_x = o.validateSchema) !== null && _x !== void 0 ? _x : true,
        validateFormats: (_y = o.validateFormats) !== null && _y !== void 0 ? _y : true,
        unicodeRegExp: (_z = o.unicodeRegExp) !== null && _z !== void 0 ? _z : true,
        int32range: (_0 = o.int32range) !== null && _0 !== void 0 ? _0 : true,
        uriResolver
      };
    }
    var Ajv2 = class {
      constructor(opts = {}) {
        this.schemas = {};
        this.refs = {};
        this.formats = /* @__PURE__ */ Object.create(null);
        this._compilations = /* @__PURE__ */ new Set();
        this._loading = {};
        this._cache = /* @__PURE__ */ new Map();
        opts = this.opts = { ...opts, ...requiredOptions(opts) };
        const { es5, lines: lines2 } = this.opts.code;
        this.scope = new codegen_2.ValueScope({ scope: {}, prefixes: EXT_SCOPE_NAMES, es5, lines: lines2 });
        this.logger = getLogger(opts.logger);
        const formatOpt = opts.validateFormats;
        opts.validateFormats = false;
        this.RULES = (0, rules_1.getRules)();
        checkOptions.call(this, removedOptions, opts, "NOT SUPPORTED");
        checkOptions.call(this, deprecatedOptions, opts, "DEPRECATED", "warn");
        this._metaOpts = getMetaSchemaOptions.call(this);
        if (opts.formats)
          addInitialFormats.call(this);
        this._addVocabularies();
        this._addDefaultMetaSchema();
        if (opts.keywords)
          addInitialKeywords.call(this, opts.keywords);
        if (typeof opts.meta == "object")
          this.addMetaSchema(opts.meta);
        addInitialSchemas.call(this);
        opts.validateFormats = formatOpt;
      }
      _addVocabularies() {
        this.addKeyword("$async");
      }
      _addDefaultMetaSchema() {
        const { $data, meta, schemaId } = this.opts;
        let _dataRefSchema = $dataRefSchema;
        if (schemaId === "id") {
          _dataRefSchema = { ...$dataRefSchema };
          _dataRefSchema.id = _dataRefSchema.$id;
          delete _dataRefSchema.$id;
        }
        if (meta && $data)
          this.addMetaSchema(_dataRefSchema, _dataRefSchema[schemaId], false);
      }
      defaultMeta() {
        const { meta, schemaId } = this.opts;
        return this.opts.defaultMeta = typeof meta == "object" ? meta[schemaId] || meta : void 0;
      }
      validate(schemaKeyRef, data) {
        let v;
        if (typeof schemaKeyRef == "string") {
          v = this.getSchema(schemaKeyRef);
          if (!v)
            throw new Error(`no schema with key or ref "${schemaKeyRef}"`);
        } else {
          v = this.compile(schemaKeyRef);
        }
        const valid = v(data);
        if (!("$async" in v))
          this.errors = v.errors;
        return valid;
      }
      compile(schema, _meta) {
        const sch = this._addSchema(schema, _meta);
        return sch.validate || this._compileSchemaEnv(sch);
      }
      compileAsync(schema, meta) {
        if (typeof this.opts.loadSchema != "function") {
          throw new Error("options.loadSchema should be a function");
        }
        const { loadSchema } = this.opts;
        return runCompileAsync.call(this, schema, meta);
        async function runCompileAsync(_schema, _meta) {
          await loadMetaSchema.call(this, _schema.$schema);
          const sch = this._addSchema(_schema, _meta);
          return sch.validate || _compileAsync.call(this, sch);
        }
        async function loadMetaSchema($ref) {
          if ($ref && !this.getSchema($ref)) {
            await runCompileAsync.call(this, { $ref }, true);
          }
        }
        async function _compileAsync(sch) {
          try {
            return this._compileSchemaEnv(sch);
          } catch (e) {
            if (!(e instanceof ref_error_1.default))
              throw e;
            checkLoaded.call(this, e);
            await loadMissingSchema.call(this, e.missingSchema);
            return _compileAsync.call(this, sch);
          }
        }
        function checkLoaded({ missingSchema: ref, missingRef }) {
          if (this.refs[ref]) {
            throw new Error(`AnySchema ${ref} is loaded but ${missingRef} cannot be resolved`);
          }
        }
        async function loadMissingSchema(ref) {
          const _schema = await _loadSchema.call(this, ref);
          if (!this.refs[ref])
            await loadMetaSchema.call(this, _schema.$schema);
          if (!this.refs[ref])
            this.addSchema(_schema, ref, meta);
        }
        async function _loadSchema(ref) {
          const p = this._loading[ref];
          if (p)
            return p;
          try {
            return await (this._loading[ref] = loadSchema(ref));
          } finally {
            delete this._loading[ref];
          }
        }
      }
      // Adds schema to the instance
      addSchema(schema, key, _meta, _validateSchema = this.opts.validateSchema) {
        if (Array.isArray(schema)) {
          for (const sch of schema)
            this.addSchema(sch, void 0, _meta, _validateSchema);
          return this;
        }
        let id;
        if (typeof schema === "object") {
          const { schemaId } = this.opts;
          id = schema[schemaId];
          if (id !== void 0 && typeof id != "string") {
            throw new Error(`schema ${schemaId} must be string`);
          }
        }
        key = (0, resolve_1.normalizeId)(key || id);
        this._checkUnique(key);
        this.schemas[key] = this._addSchema(schema, _meta, key, _validateSchema, true);
        return this;
      }
      // Add schema that will be used to validate other schemas
      // options in META_IGNORE_OPTIONS are alway set to false
      addMetaSchema(schema, key, _validateSchema = this.opts.validateSchema) {
        this.addSchema(schema, key, true, _validateSchema);
        return this;
      }
      //  Validate schema against its meta-schema
      validateSchema(schema, throwOrLogError) {
        if (typeof schema == "boolean")
          return true;
        let $schema;
        $schema = schema.$schema;
        if ($schema !== void 0 && typeof $schema != "string") {
          throw new Error("$schema must be a string");
        }
        $schema = $schema || this.opts.defaultMeta || this.defaultMeta();
        if (!$schema) {
          this.logger.warn("meta-schema not available");
          this.errors = null;
          return true;
        }
        const valid = this.validate($schema, schema);
        if (!valid && throwOrLogError) {
          const message = "schema is invalid: " + this.errorsText();
          if (this.opts.validateSchema === "log")
            this.logger.error(message);
          else
            throw new Error(message);
        }
        return valid;
      }
      // Get compiled schema by `key` or `ref`.
      // (`key` that was passed to `addSchema` or full schema reference - `schema.$id` or resolved id)
      getSchema(keyRef) {
        let sch;
        while (typeof (sch = getSchEnv.call(this, keyRef)) == "string")
          keyRef = sch;
        if (sch === void 0) {
          const { schemaId } = this.opts;
          const root = new compile_1.SchemaEnv({ schema: {}, schemaId });
          sch = compile_1.resolveSchema.call(this, root, keyRef);
          if (!sch)
            return;
          this.refs[keyRef] = sch;
        }
        return sch.validate || this._compileSchemaEnv(sch);
      }
      // Remove cached schema(s).
      // If no parameter is passed all schemas but meta-schemas are removed.
      // If RegExp is passed all schemas with key/id matching pattern but meta-schemas are removed.
      // Even if schema is referenced by other schemas it still can be removed as other schemas have local references.
      removeSchema(schemaKeyRef) {
        if (schemaKeyRef instanceof RegExp) {
          this._removeAllSchemas(this.schemas, schemaKeyRef);
          this._removeAllSchemas(this.refs, schemaKeyRef);
          return this;
        }
        switch (typeof schemaKeyRef) {
          case "undefined":
            this._removeAllSchemas(this.schemas);
            this._removeAllSchemas(this.refs);
            this._cache.clear();
            return this;
          case "string": {
            const sch = getSchEnv.call(this, schemaKeyRef);
            if (typeof sch == "object")
              this._cache.delete(sch.schema);
            delete this.schemas[schemaKeyRef];
            delete this.refs[schemaKeyRef];
            return this;
          }
          case "object": {
            const cacheKey = schemaKeyRef;
            this._cache.delete(cacheKey);
            let id = schemaKeyRef[this.opts.schemaId];
            if (id) {
              id = (0, resolve_1.normalizeId)(id);
              delete this.schemas[id];
              delete this.refs[id];
            }
            return this;
          }
          default:
            throw new Error("ajv.removeSchema: invalid parameter");
        }
      }
      // add "vocabulary" - a collection of keywords
      addVocabulary(definitions) {
        for (const def of definitions)
          this.addKeyword(def);
        return this;
      }
      addKeyword(kwdOrDef, def) {
        let keyword;
        if (typeof kwdOrDef == "string") {
          keyword = kwdOrDef;
          if (typeof def == "object") {
            this.logger.warn("these parameters are deprecated, see docs for addKeyword");
            def.keyword = keyword;
          }
        } else if (typeof kwdOrDef == "object" && def === void 0) {
          def = kwdOrDef;
          keyword = def.keyword;
          if (Array.isArray(keyword) && !keyword.length) {
            throw new Error("addKeywords: keyword must be string or non-empty array");
          }
        } else {
          throw new Error("invalid addKeywords parameters");
        }
        checkKeyword.call(this, keyword, def);
        if (!def) {
          (0, util_1.eachItem)(keyword, (kwd) => addRule.call(this, kwd));
          return this;
        }
        keywordMetaschema.call(this, def);
        const definition = {
          ...def,
          type: (0, dataType_1.getJSONTypes)(def.type),
          schemaType: (0, dataType_1.getJSONTypes)(def.schemaType)
        };
        (0, util_1.eachItem)(keyword, definition.type.length === 0 ? (k) => addRule.call(this, k, definition) : (k) => definition.type.forEach((t) => addRule.call(this, k, definition, t)));
        return this;
      }
      getKeyword(keyword) {
        const rule = this.RULES.all[keyword];
        return typeof rule == "object" ? rule.definition : !!rule;
      }
      // Remove keyword
      removeKeyword(keyword) {
        const { RULES } = this;
        delete RULES.keywords[keyword];
        delete RULES.all[keyword];
        for (const group of RULES.rules) {
          const i = group.rules.findIndex((rule) => rule.keyword === keyword);
          if (i >= 0)
            group.rules.splice(i, 1);
        }
        return this;
      }
      // Add format
      addFormat(name, format) {
        if (typeof format == "string")
          format = new RegExp(format);
        this.formats[name] = format;
        return this;
      }
      errorsText(errors = this.errors, { separator = ", ", dataVar = "data" } = {}) {
        if (!errors || errors.length === 0)
          return "No errors";
        return errors.map((e) => `${dataVar}${e.instancePath} ${e.message}`).reduce((text, msg) => text + separator + msg);
      }
      $dataMetaSchema(metaSchema, keywordsJsonPointers) {
        const rules = this.RULES.all;
        metaSchema = JSON.parse(JSON.stringify(metaSchema));
        for (const jsonPointer of keywordsJsonPointers) {
          const segments = jsonPointer.split("/").slice(1);
          let keywords = metaSchema;
          for (const seg of segments)
            keywords = keywords[seg];
          for (const key in rules) {
            const rule = rules[key];
            if (typeof rule != "object")
              continue;
            const { $data } = rule.definition;
            const schema = keywords[key];
            if ($data && schema)
              keywords[key] = schemaOrData(schema);
          }
        }
        return metaSchema;
      }
      _removeAllSchemas(schemas, regex2) {
        for (const keyRef in schemas) {
          const sch = schemas[keyRef];
          if (!regex2 || regex2.test(keyRef)) {
            if (typeof sch == "string") {
              delete schemas[keyRef];
            } else if (sch && !sch.meta) {
              this._cache.delete(sch.schema);
              delete schemas[keyRef];
            }
          }
        }
      }
      _addSchema(schema, meta, baseId, validateSchema = this.opts.validateSchema, addSchema = this.opts.addUsedSchema) {
        let id;
        const { schemaId } = this.opts;
        if (typeof schema == "object") {
          id = schema[schemaId];
        } else {
          if (this.opts.jtd)
            throw new Error("schema must be object");
          else if (typeof schema != "boolean")
            throw new Error("schema must be object or boolean");
        }
        let sch = this._cache.get(schema);
        if (sch !== void 0)
          return sch;
        baseId = (0, resolve_1.normalizeId)(id || baseId);
        const localRefs = resolve_1.getSchemaRefs.call(this, schema, baseId);
        sch = new compile_1.SchemaEnv({ schema, schemaId, meta, baseId, localRefs });
        this._cache.set(sch.schema, sch);
        if (addSchema && !baseId.startsWith("#")) {
          if (baseId)
            this._checkUnique(baseId);
          this.refs[baseId] = sch;
        }
        if (validateSchema)
          this.validateSchema(schema, true);
        return sch;
      }
      _checkUnique(id) {
        if (this.schemas[id] || this.refs[id]) {
          throw new Error(`schema with key or id "${id}" already exists`);
        }
      }
      _compileSchemaEnv(sch) {
        if (sch.meta)
          this._compileMetaSchema(sch);
        else
          compile_1.compileSchema.call(this, sch);
        if (!sch.validate)
          throw new Error("ajv implementation error");
        return sch.validate;
      }
      _compileMetaSchema(sch) {
        const currentOpts = this.opts;
        this.opts = this._metaOpts;
        try {
          compile_1.compileSchema.call(this, sch);
        } finally {
          this.opts = currentOpts;
        }
      }
    };
    Ajv2.ValidationError = validation_error_1.default;
    Ajv2.MissingRefError = ref_error_1.default;
    exports.default = Ajv2;
    function checkOptions(checkOpts, options, msg, log = "error") {
      for (const key in checkOpts) {
        const opt = key;
        if (opt in options)
          this.logger[log](`${msg}: option ${key}. ${checkOpts[opt]}`);
      }
    }
    function getSchEnv(keyRef) {
      keyRef = (0, resolve_1.normalizeId)(keyRef);
      return this.schemas[keyRef] || this.refs[keyRef];
    }
    function addInitialSchemas() {
      const optsSchemas = this.opts.schemas;
      if (!optsSchemas)
        return;
      if (Array.isArray(optsSchemas))
        this.addSchema(optsSchemas);
      else
        for (const key in optsSchemas)
          this.addSchema(optsSchemas[key], key);
    }
    function addInitialFormats() {
      for (const name in this.opts.formats) {
        const format = this.opts.formats[name];
        if (format)
          this.addFormat(name, format);
      }
    }
    function addInitialKeywords(defs) {
      if (Array.isArray(defs)) {
        this.addVocabulary(defs);
        return;
      }
      this.logger.warn("keywords option as map is deprecated, pass array");
      for (const keyword in defs) {
        const def = defs[keyword];
        if (!def.keyword)
          def.keyword = keyword;
        this.addKeyword(def);
      }
    }
    function getMetaSchemaOptions() {
      const metaOpts = { ...this.opts };
      for (const opt of META_IGNORE_OPTIONS)
        delete metaOpts[opt];
      return metaOpts;
    }
    var noLogs = { log() {
    }, warn() {
    }, error() {
    } };
    function getLogger(logger) {
      if (logger === false)
        return noLogs;
      if (logger === void 0)
        return console;
      if (logger.log && logger.warn && logger.error)
        return logger;
      throw new Error("logger must implement log, warn and error methods");
    }
    var KEYWORD_NAME = /^[a-z_$][a-z0-9_$:-]*$/i;
    function checkKeyword(keyword, def) {
      const { RULES } = this;
      (0, util_1.eachItem)(keyword, (kwd) => {
        if (RULES.keywords[kwd])
          throw new Error(`Keyword ${kwd} is already defined`);
        if (!KEYWORD_NAME.test(kwd))
          throw new Error(`Keyword ${kwd} has invalid name`);
      });
      if (!def)
        return;
      if (def.$data && !("code" in def || "validate" in def)) {
        throw new Error('$data keyword must have "code" or "validate" function');
      }
    }
    function addRule(keyword, definition, dataType) {
      var _a;
      const post = definition === null || definition === void 0 ? void 0 : definition.post;
      if (dataType && post)
        throw new Error('keyword with "post" flag cannot have "type"');
      const { RULES } = this;
      let ruleGroup = post ? RULES.post : RULES.rules.find(({ type: t }) => t === dataType);
      if (!ruleGroup) {
        ruleGroup = { type: dataType, rules: [] };
        RULES.rules.push(ruleGroup);
      }
      RULES.keywords[keyword] = true;
      if (!definition)
        return;
      const rule = {
        keyword,
        definition: {
          ...definition,
          type: (0, dataType_1.getJSONTypes)(definition.type),
          schemaType: (0, dataType_1.getJSONTypes)(definition.schemaType)
        }
      };
      if (definition.before)
        addBeforeRule.call(this, ruleGroup, rule, definition.before);
      else
        ruleGroup.rules.push(rule);
      RULES.all[keyword] = rule;
      (_a = definition.implements) === null || _a === void 0 ? void 0 : _a.forEach((kwd) => this.addKeyword(kwd));
    }
    function addBeforeRule(ruleGroup, rule, before) {
      const i = ruleGroup.rules.findIndex((_rule) => _rule.keyword === before);
      if (i >= 0) {
        ruleGroup.rules.splice(i, 0, rule);
      } else {
        ruleGroup.rules.push(rule);
        this.logger.warn(`rule ${before} is not defined`);
      }
    }
    function keywordMetaschema(def) {
      let { metaSchema } = def;
      if (metaSchema === void 0)
        return;
      if (def.$data && this.opts.$data)
        metaSchema = schemaOrData(metaSchema);
      def.validateSchema = this.compile(metaSchema, true);
    }
    var $dataRef = {
      $ref: "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#"
    };
    function schemaOrData(schema) {
      return { anyOf: [schema, $dataRef] };
    }
  }
});

// node_modules/ajv/dist/vocabularies/core/id.js
var require_id = __commonJS({
  "node_modules/ajv/dist/vocabularies/core/id.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var def = {
      keyword: "id",
      code() {
        throw new Error('NOT SUPPORTED: keyword "id", use "$id" for schema ID');
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/core/ref.js
var require_ref = __commonJS({
  "node_modules/ajv/dist/vocabularies/core/ref.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.callRef = exports.getValidate = void 0;
    var ref_error_1 = require_ref_error();
    var code_1 = require_code2();
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var compile_1 = require_compile();
    var util_1 = require_util();
    var def = {
      keyword: "$ref",
      schemaType: "string",
      code(cxt) {
        const { gen, schema: $ref, it } = cxt;
        const { baseId, schemaEnv: env, validateName, opts, self } = it;
        const { root } = env;
        if (($ref === "#" || $ref === "#/") && baseId === root.baseId)
          return callRootRef();
        const schOrEnv = compile_1.resolveRef.call(self, root, baseId, $ref);
        if (schOrEnv === void 0)
          throw new ref_error_1.default(it.opts.uriResolver, baseId, $ref);
        if (schOrEnv instanceof compile_1.SchemaEnv)
          return callValidate(schOrEnv);
        return inlineRefSchema(schOrEnv);
        function callRootRef() {
          if (env === root)
            return callRef(cxt, validateName, env, env.$async);
          const rootName = gen.scopeValue("root", { ref: root });
          return callRef(cxt, (0, codegen_1._)`${rootName}.validate`, root, root.$async);
        }
        function callValidate(sch) {
          const v = getValidate(cxt, sch);
          callRef(cxt, v, sch, sch.$async);
        }
        function inlineRefSchema(sch) {
          const schName = gen.scopeValue("schema", opts.code.source === true ? { ref: sch, code: (0, codegen_1.stringify)(sch) } : { ref: sch });
          const valid = gen.name("valid");
          const schCxt = cxt.subschema({
            schema: sch,
            dataTypes: [],
            schemaPath: codegen_1.nil,
            topSchemaRef: schName,
            errSchemaPath: $ref
          }, valid);
          cxt.mergeEvaluated(schCxt);
          cxt.ok(valid);
        }
      }
    };
    function getValidate(cxt, sch) {
      const { gen } = cxt;
      return sch.validate ? gen.scopeValue("validate", { ref: sch.validate }) : (0, codegen_1._)`${gen.scopeValue("wrapper", { ref: sch })}.validate`;
    }
    exports.getValidate = getValidate;
    function callRef(cxt, v, sch, $async) {
      const { gen, it } = cxt;
      const { allErrors, schemaEnv: env, opts } = it;
      const passCxt = opts.passContext ? names_1.default.this : codegen_1.nil;
      if ($async)
        callAsyncRef();
      else
        callSyncRef();
      function callAsyncRef() {
        if (!env.$async)
          throw new Error("async schema referenced by sync schema");
        const valid = gen.let("valid");
        gen.try(() => {
          gen.code((0, codegen_1._)`await ${(0, code_1.callValidateCode)(cxt, v, passCxt)}`);
          addEvaluatedFrom(v);
          if (!allErrors)
            gen.assign(valid, true);
        }, (e) => {
          gen.if((0, codegen_1._)`!(${e} instanceof ${it.ValidationError})`, () => gen.throw(e));
          addErrorsFrom(e);
          if (!allErrors)
            gen.assign(valid, false);
        });
        cxt.ok(valid);
      }
      function callSyncRef() {
        cxt.result((0, code_1.callValidateCode)(cxt, v, passCxt), () => addEvaluatedFrom(v), () => addErrorsFrom(v));
      }
      function addErrorsFrom(source) {
        const errs = (0, codegen_1._)`${source}.errors`;
        gen.assign(names_1.default.vErrors, (0, codegen_1._)`${names_1.default.vErrors} === null ? ${errs} : ${names_1.default.vErrors}.concat(${errs})`);
        gen.assign(names_1.default.errors, (0, codegen_1._)`${names_1.default.vErrors}.length`);
      }
      function addEvaluatedFrom(source) {
        var _a;
        if (!it.opts.unevaluated)
          return;
        const schEvaluated = (_a = sch === null || sch === void 0 ? void 0 : sch.validate) === null || _a === void 0 ? void 0 : _a.evaluated;
        if (it.props !== true) {
          if (schEvaluated && !schEvaluated.dynamicProps) {
            if (schEvaluated.props !== void 0) {
              it.props = util_1.mergeEvaluated.props(gen, schEvaluated.props, it.props);
            }
          } else {
            const props = gen.var("props", (0, codegen_1._)`${source}.evaluated.props`);
            it.props = util_1.mergeEvaluated.props(gen, props, it.props, codegen_1.Name);
          }
        }
        if (it.items !== true) {
          if (schEvaluated && !schEvaluated.dynamicItems) {
            if (schEvaluated.items !== void 0) {
              it.items = util_1.mergeEvaluated.items(gen, schEvaluated.items, it.items);
            }
          } else {
            const items = gen.var("items", (0, codegen_1._)`${source}.evaluated.items`);
            it.items = util_1.mergeEvaluated.items(gen, items, it.items, codegen_1.Name);
          }
        }
      }
    }
    exports.callRef = callRef;
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/core/index.js
var require_core2 = __commonJS({
  "node_modules/ajv/dist/vocabularies/core/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var id_1 = require_id();
    var ref_1 = require_ref();
    var core = [
      "$schema",
      "$id",
      "$defs",
      "$vocabulary",
      { keyword: "$comment" },
      "definitions",
      id_1.default,
      ref_1.default
    ];
    exports.default = core;
  }
});

// node_modules/ajv/dist/vocabularies/validation/limitNumber.js
var require_limitNumber = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/limitNumber.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var ops = codegen_1.operators;
    var KWDs = {
      maximum: { okStr: "<=", ok: ops.LTE, fail: ops.GT },
      minimum: { okStr: ">=", ok: ops.GTE, fail: ops.LT },
      exclusiveMaximum: { okStr: "<", ok: ops.LT, fail: ops.GTE },
      exclusiveMinimum: { okStr: ">", ok: ops.GT, fail: ops.LTE }
    };
    var error = {
      message: ({ keyword, schemaCode }) => (0, codegen_1.str)`must be ${KWDs[keyword].okStr} ${schemaCode}`,
      params: ({ keyword, schemaCode }) => (0, codegen_1._)`{comparison: ${KWDs[keyword].okStr}, limit: ${schemaCode}}`
    };
    var def = {
      keyword: Object.keys(KWDs),
      type: "number",
      schemaType: "number",
      $data: true,
      error,
      code(cxt) {
        const { keyword, data, schemaCode } = cxt;
        cxt.fail$data((0, codegen_1._)`${data} ${KWDs[keyword].fail} ${schemaCode} || isNaN(${data})`);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/multipleOf.js
var require_multipleOf = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/multipleOf.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var error = {
      message: ({ schemaCode }) => (0, codegen_1.str)`must be multiple of ${schemaCode}`,
      params: ({ schemaCode }) => (0, codegen_1._)`{multipleOf: ${schemaCode}}`
    };
    var def = {
      keyword: "multipleOf",
      type: "number",
      schemaType: "number",
      $data: true,
      error,
      code(cxt) {
        const { gen, data, schemaCode, it } = cxt;
        const prec = it.opts.multipleOfPrecision;
        const res = gen.let("res");
        const invalid = prec ? (0, codegen_1._)`Math.abs(Math.round(${res}) - ${res}) > 1e-${prec}` : (0, codegen_1._)`${res} !== parseInt(${res})`;
        cxt.fail$data((0, codegen_1._)`(${schemaCode} === 0 || (${res} = ${data}/${schemaCode}, ${invalid}))`);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/runtime/ucs2length.js
var require_ucs2length = __commonJS({
  "node_modules/ajv/dist/runtime/ucs2length.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    function ucs2length(str2) {
      const len = str2.length;
      let length = 0;
      let pos = 0;
      let value2;
      while (pos < len) {
        length++;
        value2 = str2.charCodeAt(pos++);
        if (value2 >= 55296 && value2 <= 56319 && pos < len) {
          value2 = str2.charCodeAt(pos);
          if ((value2 & 64512) === 56320)
            pos++;
        }
      }
      return length;
    }
    exports.default = ucs2length;
    ucs2length.code = 'require("ajv/dist/runtime/ucs2length").default';
  }
});

// node_modules/ajv/dist/vocabularies/validation/limitLength.js
var require_limitLength = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/limitLength.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var ucs2length_1 = require_ucs2length();
    var error = {
      message({ keyword, schemaCode }) {
        const comp = keyword === "maxLength" ? "more" : "fewer";
        return (0, codegen_1.str)`must NOT have ${comp} than ${schemaCode} characters`;
      },
      params: ({ schemaCode }) => (0, codegen_1._)`{limit: ${schemaCode}}`
    };
    var def = {
      keyword: ["maxLength", "minLength"],
      type: "string",
      schemaType: "number",
      $data: true,
      error,
      code(cxt) {
        const { keyword, data, schemaCode, it } = cxt;
        const op = keyword === "maxLength" ? codegen_1.operators.GT : codegen_1.operators.LT;
        const len = it.opts.unicode === false ? (0, codegen_1._)`${data}.length` : (0, codegen_1._)`${(0, util_1.useFunc)(cxt.gen, ucs2length_1.default)}(${data})`;
        cxt.fail$data((0, codegen_1._)`${len} ${op} ${schemaCode}`);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/pattern.js
var require_pattern = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/pattern.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var code_1 = require_code2();
    var util_1 = require_util();
    var codegen_1 = require_codegen();
    var error = {
      message: ({ schemaCode }) => (0, codegen_1.str)`must match pattern "${schemaCode}"`,
      params: ({ schemaCode }) => (0, codegen_1._)`{pattern: ${schemaCode}}`
    };
    var def = {
      keyword: "pattern",
      type: "string",
      schemaType: "string",
      $data: true,
      error,
      code(cxt) {
        const { gen, data, $data, schema, schemaCode, it } = cxt;
        const u = it.opts.unicodeRegExp ? "u" : "";
        if ($data) {
          const { regExp } = it.opts.code;
          const regExpCode = regExp.code === "new RegExp" ? (0, codegen_1._)`new RegExp` : (0, util_1.useFunc)(gen, regExp);
          const valid = gen.let("valid");
          gen.try(() => gen.assign(valid, (0, codegen_1._)`${regExpCode}(${schemaCode}, ${u}).test(${data})`), () => gen.assign(valid, false));
          cxt.fail$data((0, codegen_1._)`!${valid}`);
        } else {
          const regExp = (0, code_1.usePattern)(cxt, schema);
          cxt.fail$data((0, codegen_1._)`!${regExp}.test(${data})`);
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/limitProperties.js
var require_limitProperties = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/limitProperties.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var error = {
      message({ keyword, schemaCode }) {
        const comp = keyword === "maxProperties" ? "more" : "fewer";
        return (0, codegen_1.str)`must NOT have ${comp} than ${schemaCode} properties`;
      },
      params: ({ schemaCode }) => (0, codegen_1._)`{limit: ${schemaCode}}`
    };
    var def = {
      keyword: ["maxProperties", "minProperties"],
      type: "object",
      schemaType: "number",
      $data: true,
      error,
      code(cxt) {
        const { keyword, data, schemaCode } = cxt;
        const op = keyword === "maxProperties" ? codegen_1.operators.GT : codegen_1.operators.LT;
        cxt.fail$data((0, codegen_1._)`Object.keys(${data}).length ${op} ${schemaCode}`);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/required.js
var require_required = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/required.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var code_1 = require_code2();
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var error = {
      message: ({ params: { missingProperty } }) => (0, codegen_1.str)`must have required property '${missingProperty}'`,
      params: ({ params: { missingProperty } }) => (0, codegen_1._)`{missingProperty: ${missingProperty}}`
    };
    var def = {
      keyword: "required",
      type: "object",
      schemaType: "array",
      $data: true,
      error,
      code(cxt) {
        const { gen, schema, schemaCode, data, $data, it } = cxt;
        const { opts } = it;
        if (!$data && schema.length === 0)
          return;
        const useLoop = schema.length >= opts.loopRequired;
        if (it.allErrors)
          allErrorsMode();
        else
          exitOnErrorMode();
        if (opts.strictRequired) {
          const props = cxt.parentSchema.properties;
          const { definedProperties } = cxt.it;
          for (const requiredKey of schema) {
            if ((props === null || props === void 0 ? void 0 : props[requiredKey]) === void 0 && !definedProperties.has(requiredKey)) {
              const schemaPath = it.schemaEnv.baseId + it.errSchemaPath;
              const msg = `required property "${requiredKey}" is not defined at "${schemaPath}" (strictRequired)`;
              (0, util_1.checkStrictMode)(it, msg, it.opts.strictRequired);
            }
          }
        }
        function allErrorsMode() {
          if (useLoop || $data) {
            cxt.block$data(codegen_1.nil, loopAllRequired);
          } else {
            for (const prop of schema) {
              (0, code_1.checkReportMissingProp)(cxt, prop);
            }
          }
        }
        function exitOnErrorMode() {
          const missing = gen.let("missing");
          if (useLoop || $data) {
            const valid = gen.let("valid", true);
            cxt.block$data(valid, () => loopUntilMissing(missing, valid));
            cxt.ok(valid);
          } else {
            gen.if((0, code_1.checkMissingProp)(cxt, schema, missing));
            (0, code_1.reportMissingProp)(cxt, missing);
            gen.else();
          }
        }
        function loopAllRequired() {
          gen.forOf("prop", schemaCode, (prop) => {
            cxt.setParams({ missingProperty: prop });
            gen.if((0, code_1.noPropertyInData)(gen, data, prop, opts.ownProperties), () => cxt.error());
          });
        }
        function loopUntilMissing(missing, valid) {
          cxt.setParams({ missingProperty: missing });
          gen.forOf(missing, schemaCode, () => {
            gen.assign(valid, (0, code_1.propertyInData)(gen, data, missing, opts.ownProperties));
            gen.if((0, codegen_1.not)(valid), () => {
              cxt.error();
              gen.break();
            });
          }, codegen_1.nil);
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/limitItems.js
var require_limitItems = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/limitItems.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var error = {
      message({ keyword, schemaCode }) {
        const comp = keyword === "maxItems" ? "more" : "fewer";
        return (0, codegen_1.str)`must NOT have ${comp} than ${schemaCode} items`;
      },
      params: ({ schemaCode }) => (0, codegen_1._)`{limit: ${schemaCode}}`
    };
    var def = {
      keyword: ["maxItems", "minItems"],
      type: "array",
      schemaType: "number",
      $data: true,
      error,
      code(cxt) {
        const { keyword, data, schemaCode } = cxt;
        const op = keyword === "maxItems" ? codegen_1.operators.GT : codegen_1.operators.LT;
        cxt.fail$data((0, codegen_1._)`${data}.length ${op} ${schemaCode}`);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/runtime/equal.js
var require_equal = __commonJS({
  "node_modules/ajv/dist/runtime/equal.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var equal = require_fast_deep_equal();
    equal.code = 'require("ajv/dist/runtime/equal").default';
    exports.default = equal;
  }
});

// node_modules/ajv/dist/vocabularies/validation/uniqueItems.js
var require_uniqueItems = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/uniqueItems.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var dataType_1 = require_dataType();
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var equal_1 = require_equal();
    var error = {
      message: ({ params: { i, j } }) => (0, codegen_1.str)`must NOT have duplicate items (items ## ${j} and ${i} are identical)`,
      params: ({ params: { i, j } }) => (0, codegen_1._)`{i: ${i}, j: ${j}}`
    };
    var def = {
      keyword: "uniqueItems",
      type: "array",
      schemaType: "boolean",
      $data: true,
      error,
      code(cxt) {
        const { gen, data, $data, schema, parentSchema, schemaCode, it } = cxt;
        if (!$data && !schema)
          return;
        const valid = gen.let("valid");
        const itemTypes = parentSchema.items ? (0, dataType_1.getSchemaTypes)(parentSchema.items) : [];
        cxt.block$data(valid, validateUniqueItems, (0, codegen_1._)`${schemaCode} === false`);
        cxt.ok(valid);
        function validateUniqueItems() {
          const i = gen.let("i", (0, codegen_1._)`${data}.length`);
          const j = gen.let("j");
          cxt.setParams({ i, j });
          gen.assign(valid, true);
          gen.if((0, codegen_1._)`${i} > 1`, () => (canOptimize() ? loopN : loopN2)(i, j));
        }
        function canOptimize() {
          return itemTypes.length > 0 && !itemTypes.some((t) => t === "object" || t === "array");
        }
        function loopN(i, j) {
          const item = gen.name("item");
          const wrongType = (0, dataType_1.checkDataTypes)(itemTypes, item, it.opts.strictNumbers, dataType_1.DataType.Wrong);
          const indices = gen.const("indices", (0, codegen_1._)`{}`);
          gen.for((0, codegen_1._)`;${i}--;`, () => {
            gen.let(item, (0, codegen_1._)`${data}[${i}]`);
            gen.if(wrongType, (0, codegen_1._)`continue`);
            if (itemTypes.length > 1)
              gen.if((0, codegen_1._)`typeof ${item} == "string"`, (0, codegen_1._)`${item} += "_"`);
            gen.if((0, codegen_1._)`typeof ${indices}[${item}] == "number"`, () => {
              gen.assign(j, (0, codegen_1._)`${indices}[${item}]`);
              cxt.error();
              gen.assign(valid, false).break();
            }).code((0, codegen_1._)`${indices}[${item}] = ${i}`);
          });
        }
        function loopN2(i, j) {
          const eql = (0, util_1.useFunc)(gen, equal_1.default);
          const outer = gen.name("outer");
          gen.label(outer).for((0, codegen_1._)`;${i}--;`, () => gen.for((0, codegen_1._)`${j} = ${i}; ${j}--;`, () => gen.if((0, codegen_1._)`${eql}(${data}[${i}], ${data}[${j}])`, () => {
            cxt.error();
            gen.assign(valid, false).break(outer);
          })));
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/const.js
var require_const = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/const.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var equal_1 = require_equal();
    var error = {
      message: "must be equal to constant",
      params: ({ schemaCode }) => (0, codegen_1._)`{allowedValue: ${schemaCode}}`
    };
    var def = {
      keyword: "const",
      $data: true,
      error,
      code(cxt) {
        const { gen, data, $data, schemaCode, schema } = cxt;
        if ($data || schema && typeof schema == "object") {
          cxt.fail$data((0, codegen_1._)`!${(0, util_1.useFunc)(gen, equal_1.default)}(${data}, ${schemaCode})`);
        } else {
          cxt.fail((0, codegen_1._)`${schema} !== ${data}`);
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/enum.js
var require_enum = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/enum.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var equal_1 = require_equal();
    var error = {
      message: "must be equal to one of the allowed values",
      params: ({ schemaCode }) => (0, codegen_1._)`{allowedValues: ${schemaCode}}`
    };
    var def = {
      keyword: "enum",
      schemaType: "array",
      $data: true,
      error,
      code(cxt) {
        const { gen, data, $data, schema, schemaCode, it } = cxt;
        if (!$data && schema.length === 0)
          throw new Error("enum must have non-empty array");
        const useLoop = schema.length >= it.opts.loopEnum;
        let eql;
        const getEql = () => eql !== null && eql !== void 0 ? eql : eql = (0, util_1.useFunc)(gen, equal_1.default);
        let valid;
        if (useLoop || $data) {
          valid = gen.let("valid");
          cxt.block$data(valid, loopEnum);
        } else {
          if (!Array.isArray(schema))
            throw new Error("ajv implementation error");
          const vSchema = gen.const("vSchema", schemaCode);
          valid = (0, codegen_1.or)(...schema.map((_x, i) => equalCode(vSchema, i)));
        }
        cxt.pass(valid);
        function loopEnum() {
          gen.assign(valid, false);
          gen.forOf("v", schemaCode, (v) => gen.if((0, codegen_1._)`${getEql()}(${data}, ${v})`, () => gen.assign(valid, true).break()));
        }
        function equalCode(vSchema, i) {
          const sch = schema[i];
          return typeof sch === "object" && sch !== null ? (0, codegen_1._)`${getEql()}(${data}, ${vSchema}[${i}])` : (0, codegen_1._)`${data} === ${sch}`;
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/validation/index.js
var require_validation = __commonJS({
  "node_modules/ajv/dist/vocabularies/validation/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var limitNumber_1 = require_limitNumber();
    var multipleOf_1 = require_multipleOf();
    var limitLength_1 = require_limitLength();
    var pattern_1 = require_pattern();
    var limitProperties_1 = require_limitProperties();
    var required_1 = require_required();
    var limitItems_1 = require_limitItems();
    var uniqueItems_1 = require_uniqueItems();
    var const_1 = require_const();
    var enum_1 = require_enum();
    var validation = [
      // number
      limitNumber_1.default,
      multipleOf_1.default,
      // string
      limitLength_1.default,
      pattern_1.default,
      // object
      limitProperties_1.default,
      required_1.default,
      // array
      limitItems_1.default,
      uniqueItems_1.default,
      // any
      { keyword: "type", schemaType: ["string", "array"] },
      { keyword: "nullable", schemaType: "boolean" },
      const_1.default,
      enum_1.default
    ];
    exports.default = validation;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/additionalItems.js
var require_additionalItems = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/additionalItems.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.validateAdditionalItems = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var error = {
      message: ({ params: { len } }) => (0, codegen_1.str)`must NOT have more than ${len} items`,
      params: ({ params: { len } }) => (0, codegen_1._)`{limit: ${len}}`
    };
    var def = {
      keyword: "additionalItems",
      type: "array",
      schemaType: ["boolean", "object"],
      before: "uniqueItems",
      error,
      code(cxt) {
        const { parentSchema, it } = cxt;
        const { items } = parentSchema;
        if (!Array.isArray(items)) {
          (0, util_1.checkStrictMode)(it, '"additionalItems" is ignored when "items" is not an array of schemas');
          return;
        }
        validateAdditionalItems(cxt, items);
      }
    };
    function validateAdditionalItems(cxt, items) {
      const { gen, schema, data, keyword, it } = cxt;
      it.items = true;
      const len = gen.const("len", (0, codegen_1._)`${data}.length`);
      if (schema === false) {
        cxt.setParams({ len: items.length });
        cxt.pass((0, codegen_1._)`${len} <= ${items.length}`);
      } else if (typeof schema == "object" && !(0, util_1.alwaysValidSchema)(it, schema)) {
        const valid = gen.var("valid", (0, codegen_1._)`${len} <= ${items.length}`);
        gen.if((0, codegen_1.not)(valid), () => validateItems(valid));
        cxt.ok(valid);
      }
      function validateItems(valid) {
        gen.forRange("i", items.length, len, (i) => {
          cxt.subschema({ keyword, dataProp: i, dataPropType: util_1.Type.Num }, valid);
          if (!it.allErrors)
            gen.if((0, codegen_1.not)(valid), () => gen.break());
        });
      }
    }
    exports.validateAdditionalItems = validateAdditionalItems;
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/items.js
var require_items = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/items.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.validateTuple = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var code_1 = require_code2();
    var def = {
      keyword: "items",
      type: "array",
      schemaType: ["object", "array", "boolean"],
      before: "uniqueItems",
      code(cxt) {
        const { schema, it } = cxt;
        if (Array.isArray(schema))
          return validateTuple(cxt, "additionalItems", schema);
        it.items = true;
        if ((0, util_1.alwaysValidSchema)(it, schema))
          return;
        cxt.ok((0, code_1.validateArray)(cxt));
      }
    };
    function validateTuple(cxt, extraItems, schArr = cxt.schema) {
      const { gen, parentSchema, data, keyword, it } = cxt;
      checkStrictTuple(parentSchema);
      if (it.opts.unevaluated && schArr.length && it.items !== true) {
        it.items = util_1.mergeEvaluated.items(gen, schArr.length, it.items);
      }
      const valid = gen.name("valid");
      const len = gen.const("len", (0, codegen_1._)`${data}.length`);
      schArr.forEach((sch, i) => {
        if ((0, util_1.alwaysValidSchema)(it, sch))
          return;
        gen.if((0, codegen_1._)`${len} > ${i}`, () => cxt.subschema({
          keyword,
          schemaProp: i,
          dataProp: i
        }, valid));
        cxt.ok(valid);
      });
      function checkStrictTuple(sch) {
        const { opts, errSchemaPath } = it;
        const l = schArr.length;
        const fullTuple = l === sch.minItems && (l === sch.maxItems || sch[extraItems] === false);
        if (opts.strictTuples && !fullTuple) {
          const msg = `"${keyword}" is ${l}-tuple, but minItems or maxItems/${extraItems} are not specified or different at path "${errSchemaPath}"`;
          (0, util_1.checkStrictMode)(it, msg, opts.strictTuples);
        }
      }
    }
    exports.validateTuple = validateTuple;
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/prefixItems.js
var require_prefixItems = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/prefixItems.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var items_1 = require_items();
    var def = {
      keyword: "prefixItems",
      type: "array",
      schemaType: ["array"],
      before: "uniqueItems",
      code: (cxt) => (0, items_1.validateTuple)(cxt, "items")
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/items2020.js
var require_items2020 = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/items2020.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var code_1 = require_code2();
    var additionalItems_1 = require_additionalItems();
    var error = {
      message: ({ params: { len } }) => (0, codegen_1.str)`must NOT have more than ${len} items`,
      params: ({ params: { len } }) => (0, codegen_1._)`{limit: ${len}}`
    };
    var def = {
      keyword: "items",
      type: "array",
      schemaType: ["object", "boolean"],
      before: "uniqueItems",
      error,
      code(cxt) {
        const { schema, parentSchema, it } = cxt;
        const { prefixItems } = parentSchema;
        it.items = true;
        if ((0, util_1.alwaysValidSchema)(it, schema))
          return;
        if (prefixItems)
          (0, additionalItems_1.validateAdditionalItems)(cxt, prefixItems);
        else
          cxt.ok((0, code_1.validateArray)(cxt));
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/contains.js
var require_contains = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/contains.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var error = {
      message: ({ params: { min, max } }) => max === void 0 ? (0, codegen_1.str)`must contain at least ${min} valid item(s)` : (0, codegen_1.str)`must contain at least ${min} and no more than ${max} valid item(s)`,
      params: ({ params: { min, max } }) => max === void 0 ? (0, codegen_1._)`{minContains: ${min}}` : (0, codegen_1._)`{minContains: ${min}, maxContains: ${max}}`
    };
    var def = {
      keyword: "contains",
      type: "array",
      schemaType: ["object", "boolean"],
      before: "uniqueItems",
      trackErrors: true,
      error,
      code(cxt) {
        const { gen, schema, parentSchema, data, it } = cxt;
        let min;
        let max;
        const { minContains, maxContains } = parentSchema;
        if (it.opts.next) {
          min = minContains === void 0 ? 1 : minContains;
          max = maxContains;
        } else {
          min = 1;
        }
        const len = gen.const("len", (0, codegen_1._)`${data}.length`);
        cxt.setParams({ min, max });
        if (max === void 0 && min === 0) {
          (0, util_1.checkStrictMode)(it, `"minContains" == 0 without "maxContains": "contains" keyword ignored`);
          return;
        }
        if (max !== void 0 && min > max) {
          (0, util_1.checkStrictMode)(it, `"minContains" > "maxContains" is always invalid`);
          cxt.fail();
          return;
        }
        if ((0, util_1.alwaysValidSchema)(it, schema)) {
          let cond = (0, codegen_1._)`${len} >= ${min}`;
          if (max !== void 0)
            cond = (0, codegen_1._)`${cond} && ${len} <= ${max}`;
          cxt.pass(cond);
          return;
        }
        it.items = true;
        const valid = gen.name("valid");
        if (max === void 0 && min === 1) {
          validateItems(valid, () => gen.if(valid, () => gen.break()));
        } else if (min === 0) {
          gen.let(valid, true);
          if (max !== void 0)
            gen.if((0, codegen_1._)`${data}.length > 0`, validateItemsWithCount);
        } else {
          gen.let(valid, false);
          validateItemsWithCount();
        }
        cxt.result(valid, () => cxt.reset());
        function validateItemsWithCount() {
          const schValid = gen.name("_valid");
          const count3 = gen.let("count", 0);
          validateItems(schValid, () => gen.if(schValid, () => checkLimits(count3)));
        }
        function validateItems(_valid, block) {
          gen.forRange("i", 0, len, (i) => {
            cxt.subschema({
              keyword: "contains",
              dataProp: i,
              dataPropType: util_1.Type.Num,
              compositeRule: true
            }, _valid);
            block();
          });
        }
        function checkLimits(count3) {
          gen.code((0, codegen_1._)`${count3}++`);
          if (max === void 0) {
            gen.if((0, codegen_1._)`${count3} >= ${min}`, () => gen.assign(valid, true).break());
          } else {
            gen.if((0, codegen_1._)`${count3} > ${max}`, () => gen.assign(valid, false).break());
            if (min === 1)
              gen.assign(valid, true);
            else
              gen.if((0, codegen_1._)`${count3} >= ${min}`, () => gen.assign(valid, true));
          }
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/dependencies.js
var require_dependencies = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/dependencies.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.validateSchemaDeps = exports.validatePropertyDeps = exports.error = void 0;
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var code_1 = require_code2();
    exports.error = {
      message: ({ params: { property, depsCount, deps } }) => {
        const property_ies = depsCount === 1 ? "property" : "properties";
        return (0, codegen_1.str)`must have ${property_ies} ${deps} when property ${property} is present`;
      },
      params: ({ params: { property, depsCount, deps, missingProperty } }) => (0, codegen_1._)`{property: ${property},
    missingProperty: ${missingProperty},
    depsCount: ${depsCount},
    deps: ${deps}}`
      // TODO change to reference
    };
    var def = {
      keyword: "dependencies",
      type: "object",
      schemaType: "object",
      error: exports.error,
      code(cxt) {
        const [propDeps, schDeps] = splitDependencies(cxt);
        validatePropertyDeps(cxt, propDeps);
        validateSchemaDeps(cxt, schDeps);
      }
    };
    function splitDependencies({ schema }) {
      const propertyDeps = {};
      const schemaDeps = {};
      for (const key in schema) {
        if (key === "__proto__")
          continue;
        const deps = Array.isArray(schema[key]) ? propertyDeps : schemaDeps;
        deps[key] = schema[key];
      }
      return [propertyDeps, schemaDeps];
    }
    function validatePropertyDeps(cxt, propertyDeps = cxt.schema) {
      const { gen, data, it } = cxt;
      if (Object.keys(propertyDeps).length === 0)
        return;
      const missing = gen.let("missing");
      for (const prop in propertyDeps) {
        const deps = propertyDeps[prop];
        if (deps.length === 0)
          continue;
        const hasProperty = (0, code_1.propertyInData)(gen, data, prop, it.opts.ownProperties);
        cxt.setParams({
          property: prop,
          depsCount: deps.length,
          deps: deps.join(", ")
        });
        if (it.allErrors) {
          gen.if(hasProperty, () => {
            for (const depProp of deps) {
              (0, code_1.checkReportMissingProp)(cxt, depProp);
            }
          });
        } else {
          gen.if((0, codegen_1._)`${hasProperty} && (${(0, code_1.checkMissingProp)(cxt, deps, missing)})`);
          (0, code_1.reportMissingProp)(cxt, missing);
          gen.else();
        }
      }
    }
    exports.validatePropertyDeps = validatePropertyDeps;
    function validateSchemaDeps(cxt, schemaDeps = cxt.schema) {
      const { gen, data, keyword, it } = cxt;
      const valid = gen.name("valid");
      for (const prop in schemaDeps) {
        if ((0, util_1.alwaysValidSchema)(it, schemaDeps[prop]))
          continue;
        gen.if(
          (0, code_1.propertyInData)(gen, data, prop, it.opts.ownProperties),
          () => {
            const schCxt = cxt.subschema({ keyword, schemaProp: prop }, valid);
            cxt.mergeValidEvaluated(schCxt, valid);
          },
          () => gen.var(valid, true)
          // TODO var
        );
        cxt.ok(valid);
      }
    }
    exports.validateSchemaDeps = validateSchemaDeps;
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/propertyNames.js
var require_propertyNames = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/propertyNames.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var error = {
      message: "property name must be valid",
      params: ({ params }) => (0, codegen_1._)`{propertyName: ${params.propertyName}}`
    };
    var def = {
      keyword: "propertyNames",
      type: "object",
      schemaType: ["object", "boolean"],
      error,
      code(cxt) {
        const { gen, schema, data, it } = cxt;
        if ((0, util_1.alwaysValidSchema)(it, schema))
          return;
        const valid = gen.name("valid");
        gen.forIn("key", data, (key) => {
          cxt.setParams({ propertyName: key });
          cxt.subschema({
            keyword: "propertyNames",
            data: key,
            dataTypes: ["string"],
            propertyName: key,
            compositeRule: true
          }, valid);
          gen.if((0, codegen_1.not)(valid), () => {
            cxt.error(true);
            if (!it.allErrors)
              gen.break();
          });
        });
        cxt.ok(valid);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/additionalProperties.js
var require_additionalProperties = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/additionalProperties.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var code_1 = require_code2();
    var codegen_1 = require_codegen();
    var names_1 = require_names();
    var util_1 = require_util();
    var error = {
      message: "must NOT have additional properties",
      params: ({ params }) => (0, codegen_1._)`{additionalProperty: ${params.additionalProperty}}`
    };
    var def = {
      keyword: "additionalProperties",
      type: ["object"],
      schemaType: ["boolean", "object"],
      allowUndefined: true,
      trackErrors: true,
      error,
      code(cxt) {
        const { gen, schema, parentSchema, data, errsCount, it } = cxt;
        if (!errsCount)
          throw new Error("ajv implementation error");
        const { allErrors, opts } = it;
        it.props = true;
        if (opts.removeAdditional !== "all" && (0, util_1.alwaysValidSchema)(it, schema))
          return;
        const props = (0, code_1.allSchemaProperties)(parentSchema.properties);
        const patProps = (0, code_1.allSchemaProperties)(parentSchema.patternProperties);
        checkAdditionalProperties();
        cxt.ok((0, codegen_1._)`${errsCount} === ${names_1.default.errors}`);
        function checkAdditionalProperties() {
          gen.forIn("key", data, (key) => {
            if (!props.length && !patProps.length)
              additionalPropertyCode(key);
            else
              gen.if(isAdditional(key), () => additionalPropertyCode(key));
          });
        }
        function isAdditional(key) {
          let definedProp;
          if (props.length > 8) {
            const propsSchema = (0, util_1.schemaRefOrVal)(it, parentSchema.properties, "properties");
            definedProp = (0, code_1.isOwnProperty)(gen, propsSchema, key);
          } else if (props.length) {
            definedProp = (0, codegen_1.or)(...props.map((p) => (0, codegen_1._)`${key} === ${p}`));
          } else {
            definedProp = codegen_1.nil;
          }
          if (patProps.length) {
            definedProp = (0, codegen_1.or)(definedProp, ...patProps.map((p) => (0, codegen_1._)`${(0, code_1.usePattern)(cxt, p)}.test(${key})`));
          }
          return (0, codegen_1.not)(definedProp);
        }
        function deleteAdditional(key) {
          gen.code((0, codegen_1._)`delete ${data}[${key}]`);
        }
        function additionalPropertyCode(key) {
          if (opts.removeAdditional === "all" || opts.removeAdditional && schema === false) {
            deleteAdditional(key);
            return;
          }
          if (schema === false) {
            cxt.setParams({ additionalProperty: key });
            cxt.error();
            if (!allErrors)
              gen.break();
            return;
          }
          if (typeof schema == "object" && !(0, util_1.alwaysValidSchema)(it, schema)) {
            const valid = gen.name("valid");
            if (opts.removeAdditional === "failing") {
              applyAdditionalSchema(key, valid, false);
              gen.if((0, codegen_1.not)(valid), () => {
                cxt.reset();
                deleteAdditional(key);
              });
            } else {
              applyAdditionalSchema(key, valid);
              if (!allErrors)
                gen.if((0, codegen_1.not)(valid), () => gen.break());
            }
          }
        }
        function applyAdditionalSchema(key, valid, errors) {
          const subschema = {
            keyword: "additionalProperties",
            dataProp: key,
            dataPropType: util_1.Type.Str
          };
          if (errors === false) {
            Object.assign(subschema, {
              compositeRule: true,
              createErrors: false,
              allErrors: false
            });
          }
          cxt.subschema(subschema, valid);
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/properties.js
var require_properties = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/properties.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var validate_1 = require_validate();
    var code_1 = require_code2();
    var util_1 = require_util();
    var additionalProperties_1 = require_additionalProperties();
    var def = {
      keyword: "properties",
      type: "object",
      schemaType: "object",
      code(cxt) {
        const { gen, schema, parentSchema, data, it } = cxt;
        if (it.opts.removeAdditional === "all" && parentSchema.additionalProperties === void 0) {
          additionalProperties_1.default.code(new validate_1.KeywordCxt(it, additionalProperties_1.default, "additionalProperties"));
        }
        const allProps = (0, code_1.allSchemaProperties)(schema);
        for (const prop of allProps) {
          it.definedProperties.add(prop);
        }
        if (it.opts.unevaluated && allProps.length && it.props !== true) {
          it.props = util_1.mergeEvaluated.props(gen, (0, util_1.toHash)(allProps), it.props);
        }
        const properties = allProps.filter((p) => !(0, util_1.alwaysValidSchema)(it, schema[p]));
        if (properties.length === 0)
          return;
        const valid = gen.name("valid");
        for (const prop of properties) {
          if (hasDefault(prop)) {
            applyPropertySchema(prop);
          } else {
            gen.if((0, code_1.propertyInData)(gen, data, prop, it.opts.ownProperties));
            applyPropertySchema(prop);
            if (!it.allErrors)
              gen.else().var(valid, true);
            gen.endIf();
          }
          cxt.it.definedProperties.add(prop);
          cxt.ok(valid);
        }
        function hasDefault(prop) {
          return it.opts.useDefaults && !it.compositeRule && schema[prop].default !== void 0;
        }
        function applyPropertySchema(prop) {
          cxt.subschema({
            keyword: "properties",
            schemaProp: prop,
            dataProp: prop
          }, valid);
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/patternProperties.js
var require_patternProperties = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/patternProperties.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var code_1 = require_code2();
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var util_2 = require_util();
    var def = {
      keyword: "patternProperties",
      type: "object",
      schemaType: "object",
      code(cxt) {
        const { gen, schema, data, parentSchema, it } = cxt;
        const { opts } = it;
        const patterns = (0, code_1.allSchemaProperties)(schema);
        const alwaysValidPatterns = patterns.filter((p) => (0, util_1.alwaysValidSchema)(it, schema[p]));
        if (patterns.length === 0 || alwaysValidPatterns.length === patterns.length && (!it.opts.unevaluated || it.props === true)) {
          return;
        }
        const checkProperties = opts.strictSchema && !opts.allowMatchingProperties && parentSchema.properties;
        const valid = gen.name("valid");
        if (it.props !== true && !(it.props instanceof codegen_1.Name)) {
          it.props = (0, util_2.evaluatedPropsToName)(gen, it.props);
        }
        const { props } = it;
        validatePatternProperties();
        function validatePatternProperties() {
          for (const pat of patterns) {
            if (checkProperties)
              checkMatchingProperties(pat);
            if (it.allErrors) {
              validateProperties(pat);
            } else {
              gen.var(valid, true);
              validateProperties(pat);
              gen.if(valid);
            }
          }
        }
        function checkMatchingProperties(pat) {
          for (const prop in checkProperties) {
            if (new RegExp(pat).test(prop)) {
              (0, util_1.checkStrictMode)(it, `property ${prop} matches pattern ${pat} (use allowMatchingProperties)`);
            }
          }
        }
        function validateProperties(pat) {
          gen.forIn("key", data, (key) => {
            gen.if((0, codegen_1._)`${(0, code_1.usePattern)(cxt, pat)}.test(${key})`, () => {
              const alwaysValid = alwaysValidPatterns.includes(pat);
              if (!alwaysValid) {
                cxt.subschema({
                  keyword: "patternProperties",
                  schemaProp: pat,
                  dataProp: key,
                  dataPropType: util_2.Type.Str
                }, valid);
              }
              if (it.opts.unevaluated && props !== true) {
                gen.assign((0, codegen_1._)`${props}[${key}]`, true);
              } else if (!alwaysValid && !it.allErrors) {
                gen.if((0, codegen_1.not)(valid), () => gen.break());
              }
            });
          });
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/not.js
var require_not = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/not.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var util_1 = require_util();
    var def = {
      keyword: "not",
      schemaType: ["object", "boolean"],
      trackErrors: true,
      code(cxt) {
        const { gen, schema, it } = cxt;
        if ((0, util_1.alwaysValidSchema)(it, schema)) {
          cxt.fail();
          return;
        }
        const valid = gen.name("valid");
        cxt.subschema({
          keyword: "not",
          compositeRule: true,
          createErrors: false,
          allErrors: false
        }, valid);
        cxt.failResult(valid, () => cxt.reset(), () => cxt.error());
      },
      error: { message: "must NOT be valid" }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/anyOf.js
var require_anyOf = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/anyOf.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var code_1 = require_code2();
    var def = {
      keyword: "anyOf",
      schemaType: "array",
      trackErrors: true,
      code: code_1.validateUnion,
      error: { message: "must match a schema in anyOf" }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/oneOf.js
var require_oneOf = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/oneOf.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var error = {
      message: "must match exactly one schema in oneOf",
      params: ({ params }) => (0, codegen_1._)`{passingSchemas: ${params.passing}}`
    };
    var def = {
      keyword: "oneOf",
      schemaType: "array",
      trackErrors: true,
      error,
      code(cxt) {
        const { gen, schema, parentSchema, it } = cxt;
        if (!Array.isArray(schema))
          throw new Error("ajv implementation error");
        if (it.opts.discriminator && parentSchema.discriminator)
          return;
        const schArr = schema;
        const valid = gen.let("valid", false);
        const passing = gen.let("passing", null);
        const schValid = gen.name("_valid");
        cxt.setParams({ passing });
        gen.block(validateOneOf);
        cxt.result(valid, () => cxt.reset(), () => cxt.error(true));
        function validateOneOf() {
          schArr.forEach((sch, i) => {
            let schCxt;
            if ((0, util_1.alwaysValidSchema)(it, sch)) {
              gen.var(schValid, true);
            } else {
              schCxt = cxt.subschema({
                keyword: "oneOf",
                schemaProp: i,
                compositeRule: true
              }, schValid);
            }
            if (i > 0) {
              gen.if((0, codegen_1._)`${schValid} && ${valid}`).assign(valid, false).assign(passing, (0, codegen_1._)`[${passing}, ${i}]`).else();
            }
            gen.if(schValid, () => {
              gen.assign(valid, true);
              gen.assign(passing, i);
              if (schCxt)
                cxt.mergeEvaluated(schCxt, codegen_1.Name);
            });
          });
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/allOf.js
var require_allOf = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/allOf.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var util_1 = require_util();
    var def = {
      keyword: "allOf",
      schemaType: "array",
      code(cxt) {
        const { gen, schema, it } = cxt;
        if (!Array.isArray(schema))
          throw new Error("ajv implementation error");
        const valid = gen.name("valid");
        schema.forEach((sch, i) => {
          if ((0, util_1.alwaysValidSchema)(it, sch))
            return;
          const schCxt = cxt.subschema({ keyword: "allOf", schemaProp: i }, valid);
          cxt.ok(valid);
          cxt.mergeEvaluated(schCxt);
        });
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/if.js
var require_if = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/if.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var util_1 = require_util();
    var error = {
      message: ({ params }) => (0, codegen_1.str)`must match "${params.ifClause}" schema`,
      params: ({ params }) => (0, codegen_1._)`{failingKeyword: ${params.ifClause}}`
    };
    var def = {
      keyword: "if",
      schemaType: ["object", "boolean"],
      trackErrors: true,
      error,
      code(cxt) {
        const { gen, parentSchema, it } = cxt;
        if (parentSchema.then === void 0 && parentSchema.else === void 0) {
          (0, util_1.checkStrictMode)(it, '"if" without "then" and "else" is ignored');
        }
        const hasThen = hasSchema(it, "then");
        const hasElse = hasSchema(it, "else");
        if (!hasThen && !hasElse)
          return;
        const valid = gen.let("valid", true);
        const schValid = gen.name("_valid");
        validateIf();
        cxt.reset();
        if (hasThen && hasElse) {
          const ifClause = gen.let("ifClause");
          cxt.setParams({ ifClause });
          gen.if(schValid, validateClause("then", ifClause), validateClause("else", ifClause));
        } else if (hasThen) {
          gen.if(schValid, validateClause("then"));
        } else {
          gen.if((0, codegen_1.not)(schValid), validateClause("else"));
        }
        cxt.pass(valid, () => cxt.error(true));
        function validateIf() {
          const schCxt = cxt.subschema({
            keyword: "if",
            compositeRule: true,
            createErrors: false,
            allErrors: false
          }, schValid);
          cxt.mergeEvaluated(schCxt);
        }
        function validateClause(keyword, ifClause) {
          return () => {
            const schCxt = cxt.subschema({ keyword }, schValid);
            gen.assign(valid, schValid);
            cxt.mergeValidEvaluated(schCxt, valid);
            if (ifClause)
              gen.assign(ifClause, (0, codegen_1._)`${keyword}`);
            else
              cxt.setParams({ ifClause: keyword });
          };
        }
      }
    };
    function hasSchema(it, keyword) {
      const schema = it.schema[keyword];
      return schema !== void 0 && !(0, util_1.alwaysValidSchema)(it, schema);
    }
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/thenElse.js
var require_thenElse = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/thenElse.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var util_1 = require_util();
    var def = {
      keyword: ["then", "else"],
      schemaType: ["object", "boolean"],
      code({ keyword, parentSchema, it }) {
        if (parentSchema.if === void 0)
          (0, util_1.checkStrictMode)(it, `"${keyword}" without "if" is ignored`);
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/applicator/index.js
var require_applicator = __commonJS({
  "node_modules/ajv/dist/vocabularies/applicator/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var additionalItems_1 = require_additionalItems();
    var prefixItems_1 = require_prefixItems();
    var items_1 = require_items();
    var items2020_1 = require_items2020();
    var contains_1 = require_contains();
    var dependencies_1 = require_dependencies();
    var propertyNames_1 = require_propertyNames();
    var additionalProperties_1 = require_additionalProperties();
    var properties_1 = require_properties();
    var patternProperties_1 = require_patternProperties();
    var not_1 = require_not();
    var anyOf_1 = require_anyOf();
    var oneOf_1 = require_oneOf();
    var allOf_1 = require_allOf();
    var if_1 = require_if();
    var thenElse_1 = require_thenElse();
    function getApplicator(draft2020 = false) {
      const applicator = [
        // any
        not_1.default,
        anyOf_1.default,
        oneOf_1.default,
        allOf_1.default,
        if_1.default,
        thenElse_1.default,
        // object
        propertyNames_1.default,
        additionalProperties_1.default,
        dependencies_1.default,
        properties_1.default,
        patternProperties_1.default
      ];
      if (draft2020)
        applicator.push(prefixItems_1.default, items2020_1.default);
      else
        applicator.push(additionalItems_1.default, items_1.default);
      applicator.push(contains_1.default);
      return applicator;
    }
    exports.default = getApplicator;
  }
});

// node_modules/ajv/dist/vocabularies/format/format.js
var require_format = __commonJS({
  "node_modules/ajv/dist/vocabularies/format/format.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var error = {
      message: ({ schemaCode }) => (0, codegen_1.str)`must match format "${schemaCode}"`,
      params: ({ schemaCode }) => (0, codegen_1._)`{format: ${schemaCode}}`
    };
    var def = {
      keyword: "format",
      type: ["number", "string"],
      schemaType: "string",
      $data: true,
      error,
      code(cxt, ruleType) {
        const { gen, data, $data, schema, schemaCode, it } = cxt;
        const { opts, errSchemaPath, schemaEnv, self } = it;
        if (!opts.validateFormats)
          return;
        if ($data)
          validate$DataFormat();
        else
          validateFormat();
        function validate$DataFormat() {
          const fmts = gen.scopeValue("formats", {
            ref: self.formats,
            code: opts.code.formats
          });
          const fDef = gen.const("fDef", (0, codegen_1._)`${fmts}[${schemaCode}]`);
          const fType = gen.let("fType");
          const format = gen.let("format");
          gen.if((0, codegen_1._)`typeof ${fDef} == "object" && !(${fDef} instanceof RegExp)`, () => gen.assign(fType, (0, codegen_1._)`${fDef}.type || "string"`).assign(format, (0, codegen_1._)`${fDef}.validate`), () => gen.assign(fType, (0, codegen_1._)`"string"`).assign(format, fDef));
          cxt.fail$data((0, codegen_1.or)(unknownFmt(), invalidFmt()));
          function unknownFmt() {
            if (opts.strictSchema === false)
              return codegen_1.nil;
            return (0, codegen_1._)`${schemaCode} && !${format}`;
          }
          function invalidFmt() {
            const callFormat = schemaEnv.$async ? (0, codegen_1._)`(${fDef}.async ? await ${format}(${data}) : ${format}(${data}))` : (0, codegen_1._)`${format}(${data})`;
            const validData = (0, codegen_1._)`(typeof ${format} == "function" ? ${callFormat} : ${format}.test(${data}))`;
            return (0, codegen_1._)`${format} && ${format} !== true && ${fType} === ${ruleType} && !${validData}`;
          }
        }
        function validateFormat() {
          const formatDef = self.formats[schema];
          if (!formatDef) {
            unknownFormat();
            return;
          }
          if (formatDef === true)
            return;
          const [fmtType, format, fmtRef] = getFormat(formatDef);
          if (fmtType === ruleType)
            cxt.pass(validCondition());
          function unknownFormat() {
            if (opts.strictSchema === false) {
              self.logger.warn(unknownMsg());
              return;
            }
            throw new Error(unknownMsg());
            function unknownMsg() {
              return `unknown format "${schema}" ignored in schema at path "${errSchemaPath}"`;
            }
          }
          function getFormat(fmtDef) {
            const code = fmtDef instanceof RegExp ? (0, codegen_1.regexpCode)(fmtDef) : opts.code.formats ? (0, codegen_1._)`${opts.code.formats}${(0, codegen_1.getProperty)(schema)}` : void 0;
            const fmt = gen.scopeValue("formats", { key: schema, ref: fmtDef, code });
            if (typeof fmtDef == "object" && !(fmtDef instanceof RegExp)) {
              return [fmtDef.type || "string", fmtDef.validate, (0, codegen_1._)`${fmt}.validate`];
            }
            return ["string", fmtDef, fmt];
          }
          function validCondition() {
            if (typeof formatDef == "object" && !(formatDef instanceof RegExp) && formatDef.async) {
              if (!schemaEnv.$async)
                throw new Error("async format in sync schema");
              return (0, codegen_1._)`await ${fmtRef}(${data})`;
            }
            return typeof format == "function" ? (0, codegen_1._)`${fmtRef}(${data})` : (0, codegen_1._)`${fmtRef}.test(${data})`;
          }
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/vocabularies/format/index.js
var require_format2 = __commonJS({
  "node_modules/ajv/dist/vocabularies/format/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var format_1 = require_format();
    var format = [format_1.default];
    exports.default = format;
  }
});

// node_modules/ajv/dist/vocabularies/metadata.js
var require_metadata = __commonJS({
  "node_modules/ajv/dist/vocabularies/metadata.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.contentVocabulary = exports.metadataVocabulary = void 0;
    exports.metadataVocabulary = [
      "title",
      "description",
      "default",
      "deprecated",
      "readOnly",
      "writeOnly",
      "examples"
    ];
    exports.contentVocabulary = [
      "contentMediaType",
      "contentEncoding",
      "contentSchema"
    ];
  }
});

// node_modules/ajv/dist/vocabularies/draft7.js
var require_draft7 = __commonJS({
  "node_modules/ajv/dist/vocabularies/draft7.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var core_1 = require_core2();
    var validation_1 = require_validation();
    var applicator_1 = require_applicator();
    var format_1 = require_format2();
    var metadata_1 = require_metadata();
    var draft7Vocabularies = [
      core_1.default,
      validation_1.default,
      (0, applicator_1.default)(),
      format_1.default,
      metadata_1.metadataVocabulary,
      metadata_1.contentVocabulary
    ];
    exports.default = draft7Vocabularies;
  }
});

// node_modules/ajv/dist/vocabularies/discriminator/types.js
var require_types = __commonJS({
  "node_modules/ajv/dist/vocabularies/discriminator/types.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.DiscrError = void 0;
    var DiscrError;
    (function(DiscrError2) {
      DiscrError2["Tag"] = "tag";
      DiscrError2["Mapping"] = "mapping";
    })(DiscrError || (exports.DiscrError = DiscrError = {}));
  }
});

// node_modules/ajv/dist/vocabularies/discriminator/index.js
var require_discriminator = __commonJS({
  "node_modules/ajv/dist/vocabularies/discriminator/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var codegen_1 = require_codegen();
    var types_1 = require_types();
    var compile_1 = require_compile();
    var ref_error_1 = require_ref_error();
    var util_1 = require_util();
    var error = {
      message: ({ params: { discrError, tagName } }) => discrError === types_1.DiscrError.Tag ? `tag "${tagName}" must be string` : `value of tag "${tagName}" must be in oneOf`,
      params: ({ params: { discrError, tag, tagName } }) => (0, codegen_1._)`{error: ${discrError}, tag: ${tagName}, tagValue: ${tag}}`
    };
    var def = {
      keyword: "discriminator",
      type: "object",
      schemaType: "object",
      error,
      code(cxt) {
        const { gen, data, schema, parentSchema, it } = cxt;
        const { oneOf } = parentSchema;
        if (!it.opts.discriminator) {
          throw new Error("discriminator: requires discriminator option");
        }
        const tagName = schema.propertyName;
        if (typeof tagName != "string")
          throw new Error("discriminator: requires propertyName");
        if (schema.mapping)
          throw new Error("discriminator: mapping is not supported");
        if (!oneOf)
          throw new Error("discriminator: requires oneOf keyword");
        const valid = gen.let("valid", false);
        const tag = gen.const("tag", (0, codegen_1._)`${data}${(0, codegen_1.getProperty)(tagName)}`);
        gen.if((0, codegen_1._)`typeof ${tag} == "string"`, () => validateMapping(), () => cxt.error(false, { discrError: types_1.DiscrError.Tag, tag, tagName }));
        cxt.ok(valid);
        function validateMapping() {
          const mapping = getMapping();
          gen.if(false);
          for (const tagValue in mapping) {
            gen.elseIf((0, codegen_1._)`${tag} === ${tagValue}`);
            gen.assign(valid, applyTagSchema(mapping[tagValue]));
          }
          gen.else();
          cxt.error(false, { discrError: types_1.DiscrError.Mapping, tag, tagName });
          gen.endIf();
        }
        function applyTagSchema(schemaProp) {
          const _valid = gen.name("valid");
          const schCxt = cxt.subschema({ keyword: "oneOf", schemaProp }, _valid);
          cxt.mergeEvaluated(schCxt, codegen_1.Name);
          return _valid;
        }
        function getMapping() {
          var _a;
          const oneOfMapping = {};
          const topRequired = hasRequired(parentSchema);
          let tagRequired = true;
          for (let i = 0; i < oneOf.length; i++) {
            let sch = oneOf[i];
            if ((sch === null || sch === void 0 ? void 0 : sch.$ref) && !(0, util_1.schemaHasRulesButRef)(sch, it.self.RULES)) {
              const ref = sch.$ref;
              sch = compile_1.resolveRef.call(it.self, it.schemaEnv.root, it.baseId, ref);
              if (sch instanceof compile_1.SchemaEnv)
                sch = sch.schema;
              if (sch === void 0)
                throw new ref_error_1.default(it.opts.uriResolver, it.baseId, ref);
            }
            const propSch = (_a = sch === null || sch === void 0 ? void 0 : sch.properties) === null || _a === void 0 ? void 0 : _a[tagName];
            if (typeof propSch != "object") {
              throw new Error(`discriminator: oneOf subschemas (or referenced schemas) must have "properties/${tagName}"`);
            }
            tagRequired = tagRequired && (topRequired || hasRequired(sch));
            addMappings(propSch, i);
          }
          if (!tagRequired)
            throw new Error(`discriminator: "${tagName}" must be required`);
          return oneOfMapping;
          function hasRequired({ required }) {
            return Array.isArray(required) && required.includes(tagName);
          }
          function addMappings(sch, i) {
            if (sch.const) {
              addMapping(sch.const, i);
            } else if (sch.enum) {
              for (const tagValue of sch.enum) {
                addMapping(tagValue, i);
              }
            } else {
              throw new Error(`discriminator: "properties/${tagName}" must have "const" or "enum"`);
            }
          }
          function addMapping(tagValue, i) {
            if (typeof tagValue != "string" || tagValue in oneOfMapping) {
              throw new Error(`discriminator: "${tagName}" values must be unique strings`);
            }
            oneOfMapping[tagValue] = i;
          }
        }
      }
    };
    exports.default = def;
  }
});

// node_modules/ajv/dist/refs/json-schema-draft-07.json
var require_json_schema_draft_07 = __commonJS({
  "node_modules/ajv/dist/refs/json-schema-draft-07.json"(exports, module) {
    module.exports = {
      $schema: "http://json-schema.org/draft-07/schema#",
      $id: "http://json-schema.org/draft-07/schema#",
      title: "Core schema meta-schema",
      definitions: {
        schemaArray: {
          type: "array",
          minItems: 1,
          items: { $ref: "#" }
        },
        nonNegativeInteger: {
          type: "integer",
          minimum: 0
        },
        nonNegativeIntegerDefault0: {
          allOf: [{ $ref: "#/definitions/nonNegativeInteger" }, { default: 0 }]
        },
        simpleTypes: {
          enum: ["array", "boolean", "integer", "null", "number", "object", "string"]
        },
        stringArray: {
          type: "array",
          items: { type: "string" },
          uniqueItems: true,
          default: []
        }
      },
      type: ["object", "boolean"],
      properties: {
        $id: {
          type: "string",
          format: "uri-reference"
        },
        $schema: {
          type: "string",
          format: "uri"
        },
        $ref: {
          type: "string",
          format: "uri-reference"
        },
        $comment: {
          type: "string"
        },
        title: {
          type: "string"
        },
        description: {
          type: "string"
        },
        default: true,
        readOnly: {
          type: "boolean",
          default: false
        },
        examples: {
          type: "array",
          items: true
        },
        multipleOf: {
          type: "number",
          exclusiveMinimum: 0
        },
        maximum: {
          type: "number"
        },
        exclusiveMaximum: {
          type: "number"
        },
        minimum: {
          type: "number"
        },
        exclusiveMinimum: {
          type: "number"
        },
        maxLength: { $ref: "#/definitions/nonNegativeInteger" },
        minLength: { $ref: "#/definitions/nonNegativeIntegerDefault0" },
        pattern: {
          type: "string",
          format: "regex"
        },
        additionalItems: { $ref: "#" },
        items: {
          anyOf: [{ $ref: "#" }, { $ref: "#/definitions/schemaArray" }],
          default: true
        },
        maxItems: { $ref: "#/definitions/nonNegativeInteger" },
        minItems: { $ref: "#/definitions/nonNegativeIntegerDefault0" },
        uniqueItems: {
          type: "boolean",
          default: false
        },
        contains: { $ref: "#" },
        maxProperties: { $ref: "#/definitions/nonNegativeInteger" },
        minProperties: { $ref: "#/definitions/nonNegativeIntegerDefault0" },
        required: { $ref: "#/definitions/stringArray" },
        additionalProperties: { $ref: "#" },
        definitions: {
          type: "object",
          additionalProperties: { $ref: "#" },
          default: {}
        },
        properties: {
          type: "object",
          additionalProperties: { $ref: "#" },
          default: {}
        },
        patternProperties: {
          type: "object",
          additionalProperties: { $ref: "#" },
          propertyNames: { format: "regex" },
          default: {}
        },
        dependencies: {
          type: "object",
          additionalProperties: {
            anyOf: [{ $ref: "#" }, { $ref: "#/definitions/stringArray" }]
          }
        },
        propertyNames: { $ref: "#" },
        const: true,
        enum: {
          type: "array",
          items: true,
          minItems: 1,
          uniqueItems: true
        },
        type: {
          anyOf: [
            { $ref: "#/definitions/simpleTypes" },
            {
              type: "array",
              items: { $ref: "#/definitions/simpleTypes" },
              minItems: 1,
              uniqueItems: true
            }
          ]
        },
        format: { type: "string" },
        contentMediaType: { type: "string" },
        contentEncoding: { type: "string" },
        if: { $ref: "#" },
        then: { $ref: "#" },
        else: { $ref: "#" },
        allOf: { $ref: "#/definitions/schemaArray" },
        anyOf: { $ref: "#/definitions/schemaArray" },
        oneOf: { $ref: "#/definitions/schemaArray" },
        not: { $ref: "#" }
      },
      default: true
    };
  }
});

// node_modules/ajv/dist/ajv.js
var require_ajv = __commonJS({
  "node_modules/ajv/dist/ajv.js"(exports, module) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.MissingRefError = exports.ValidationError = exports.CodeGen = exports.Name = exports.nil = exports.stringify = exports.str = exports._ = exports.KeywordCxt = exports.Ajv = void 0;
    var core_1 = require_core();
    var draft7_1 = require_draft7();
    var discriminator_1 = require_discriminator();
    var draft7MetaSchema = require_json_schema_draft_07();
    var META_SUPPORT_DATA = ["/properties"];
    var META_SCHEMA_ID = "http://json-schema.org/draft-07/schema";
    var Ajv2 = class extends core_1.default {
      _addVocabularies() {
        super._addVocabularies();
        draft7_1.default.forEach((v) => this.addVocabulary(v));
        if (this.opts.discriminator)
          this.addKeyword(discriminator_1.default);
      }
      _addDefaultMetaSchema() {
        super._addDefaultMetaSchema();
        if (!this.opts.meta)
          return;
        const metaSchema = this.opts.$data ? this.$dataMetaSchema(draft7MetaSchema, META_SUPPORT_DATA) : draft7MetaSchema;
        this.addMetaSchema(metaSchema, META_SCHEMA_ID, false);
        this.refs["http://json-schema.org/schema"] = META_SCHEMA_ID;
      }
      defaultMeta() {
        return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(META_SCHEMA_ID) ? META_SCHEMA_ID : void 0);
      }
    };
    exports.Ajv = Ajv2;
    module.exports = exports = Ajv2;
    module.exports.Ajv = Ajv2;
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = Ajv2;
    var validate_1 = require_validate();
    Object.defineProperty(exports, "KeywordCxt", { enumerable: true, get: function() {
      return validate_1.KeywordCxt;
    } });
    var codegen_1 = require_codegen();
    Object.defineProperty(exports, "_", { enumerable: true, get: function() {
      return codegen_1._;
    } });
    Object.defineProperty(exports, "str", { enumerable: true, get: function() {
      return codegen_1.str;
    } });
    Object.defineProperty(exports, "stringify", { enumerable: true, get: function() {
      return codegen_1.stringify;
    } });
    Object.defineProperty(exports, "nil", { enumerable: true, get: function() {
      return codegen_1.nil;
    } });
    Object.defineProperty(exports, "Name", { enumerable: true, get: function() {
      return codegen_1.Name;
    } });
    Object.defineProperty(exports, "CodeGen", { enumerable: true, get: function() {
      return codegen_1.CodeGen;
    } });
    var validation_error_1 = require_validation_error();
    Object.defineProperty(exports, "ValidationError", { enumerable: true, get: function() {
      return validation_error_1.default;
    } });
    var ref_error_1 = require_ref_error();
    Object.defineProperty(exports, "MissingRefError", { enumerable: true, get: function() {
      return ref_error_1.default;
    } });
  }
});

// node_modules/ajv-formats/dist/formats.js
var require_formats = __commonJS({
  "node_modules/ajv-formats/dist/formats.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.formatNames = exports.fastFormats = exports.fullFormats = void 0;
    function fmtDef(validate, compare) {
      return { validate, compare };
    }
    exports.fullFormats = {
      // date: http://tools.ietf.org/html/rfc3339#section-5.6
      date: fmtDef(date2, compareDate),
      // date-time: http://tools.ietf.org/html/rfc3339#section-5.6
      time: fmtDef(getTime(true), compareTime),
      "date-time": fmtDef(getDateTime(true), compareDateTime),
      "iso-time": fmtDef(getTime(), compareIsoTime),
      "iso-date-time": fmtDef(getDateTime(), compareIsoDateTime),
      // duration: https://tools.ietf.org/html/rfc3339#appendix-A
      duration: /^P(?!$)((\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+S)?)?|(\d+W)?)$/,
      uri,
      "uri-reference": /^(?:[a-z][a-z0-9+\-.]*:)?(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'"()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?(?:\?(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i,
      // uri-template: https://tools.ietf.org/html/rfc6570
      "uri-template": /^(?:(?:[^\x00-\x20"'<>%\\^`{|}]|%[0-9a-f]{2})|\{[+#./;?&=,!@|]?(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?(?:,(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?)*\})*$/i,
      // For the source: https://gist.github.com/dperini/729294
      // For test cases: https://mathiasbynens.be/demo/url-regex
      url: /^(?:https?|ftp):\/\/(?:\S+(?::\S*)?@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)(?:\.(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)*(?:\.(?:[a-z\u{00a1}-\u{ffff}]{2,})))(?::\d{2,5})?(?:\/[^\s]*)?$/iu,
      email: /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i,
      hostname: /^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[-0-9a-z]{0,61}[0-9a-z])?)*\.?$/i,
      // optimized https://www.safaribooksonline.com/library/view/regular-expressions-cookbook/9780596802837/ch07s16.html
      ipv4: /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/,
      ipv6: /^((([0-9a-f]{1,4}:){7}([0-9a-f]{1,4}|:))|(([0-9a-f]{1,4}:){6}(:[0-9a-f]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){5}(((:[0-9a-f]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){4}(((:[0-9a-f]{1,4}){1,3})|((:[0-9a-f]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){3}(((:[0-9a-f]{1,4}){1,4})|((:[0-9a-f]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){2}(((:[0-9a-f]{1,4}){1,5})|((:[0-9a-f]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){1}(((:[0-9a-f]{1,4}){1,6})|((:[0-9a-f]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-f]{1,4}){1,7})|((:[0-9a-f]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:)))$/i,
      regex: regex2,
      // uuid: http://tools.ietf.org/html/rfc4122
      uuid: /^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
      // JSON-pointer: https://tools.ietf.org/html/rfc6901
      // uri fragment: https://tools.ietf.org/html/rfc3986#appendix-A
      "json-pointer": /^(?:\/(?:[^~/]|~0|~1)*)*$/,
      "json-pointer-uri-fragment": /^#(?:\/(?:[a-z0-9_\-.!$&'()*+,;:=@]|%[0-9a-f]{2}|~0|~1)*)*$/i,
      // relative JSON-pointer: http://tools.ietf.org/html/draft-luff-relative-json-pointer-00
      "relative-json-pointer": /^(?:0|[1-9][0-9]*)(?:#|(?:\/(?:[^~/]|~0|~1)*)*)$/,
      // the following formats are used by the openapi specification: https://spec.openapis.org/oas/v3.0.0#data-types
      // byte: https://github.com/miguelmota/is-base64
      byte,
      // signed 32 bit integer
      int32: { type: "number", validate: validateInt32 },
      // signed 64 bit integer
      int64: { type: "number", validate: validateInt64 },
      // C-type float
      float: { type: "number", validate: validateNumber },
      // C-type double
      double: { type: "number", validate: validateNumber },
      // hint to the UI to hide input strings
      password: true,
      // unchecked string payload
      binary: true
    };
    exports.fastFormats = {
      ...exports.fullFormats,
      date: fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\d$/, compareDate),
      time: fmtDef(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, compareTime),
      "date-time": fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\dt(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, compareDateTime),
      "iso-time": fmtDef(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, compareIsoTime),
      "iso-date-time": fmtDef(/^\d\d\d\d-[0-1]\d-[0-3]\d[t\s](?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, compareIsoDateTime),
      // uri: https://github.com/mafintosh/is-my-json-valid/blob/master/formats.js
      uri: /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/)?[^\s]*$/i,
      "uri-reference": /^(?:(?:[a-z][a-z0-9+\-.]*:)?\/?\/)?(?:[^\\\s#][^\s#]*)?(?:#[^\\\s]*)?$/i,
      // email (sources from jsen validator):
      // http://stackoverflow.com/questions/201323/using-a-regular-expression-to-validate-an-email-address#answer-8829363
      // http://www.w3.org/TR/html5/forms.html#valid-e-mail-address (search for 'wilful violation')
      email: /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i
    };
    exports.formatNames = Object.keys(exports.fullFormats);
    function isLeapYear(year) {
      return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    }
    var DATE2 = /^(\d\d\d\d)-(\d\d)-(\d\d)$/;
    var DAYS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    function date2(str2) {
      const matches = DATE2.exec(str2);
      if (!matches)
        return false;
      const year = +matches[1];
      const month = +matches[2];
      const day = +matches[3];
      return month >= 1 && month <= 12 && day >= 1 && day <= (month === 2 && isLeapYear(year) ? 29 : DAYS[month]);
    }
    function compareDate(d1, d2) {
      if (!(d1 && d2))
        return void 0;
      if (d1 > d2)
        return 1;
      if (d1 < d2)
        return -1;
      return 0;
    }
    var TIME = /^(\d\d):(\d\d):(\d\d(?:\.\d+)?)(z|([+-])(\d\d)(?::?(\d\d))?)?$/i;
    function getTime(strictTimeZone) {
      return function time(str2) {
        const matches = TIME.exec(str2);
        if (!matches)
          return false;
        const hr = +matches[1];
        const min = +matches[2];
        const sec = +matches[3];
        const tz = matches[4];
        const tzSign = matches[5] === "-" ? -1 : 1;
        const tzH = +(matches[6] || 0);
        const tzM = +(matches[7] || 0);
        if (tzH > 23 || tzM > 59 || strictTimeZone && !tz)
          return false;
        if (hr <= 23 && min <= 59 && sec < 60)
          return true;
        const utcMin = min - tzM * tzSign;
        const utcHr = hr - tzH * tzSign - (utcMin < 0 ? 1 : 0);
        return (utcHr === 23 || utcHr === -1) && (utcMin === 59 || utcMin === -1) && sec < 61;
      };
    }
    function compareTime(s1, s2) {
      if (!(s1 && s2))
        return void 0;
      const t1 = (/* @__PURE__ */ new Date("2020-01-01T" + s1)).valueOf();
      const t2 = (/* @__PURE__ */ new Date("2020-01-01T" + s2)).valueOf();
      if (!(t1 && t2))
        return void 0;
      return t1 - t2;
    }
    function compareIsoTime(t1, t2) {
      if (!(t1 && t2))
        return void 0;
      const a1 = TIME.exec(t1);
      const a2 = TIME.exec(t2);
      if (!(a1 && a2))
        return void 0;
      t1 = a1[1] + a1[2] + a1[3];
      t2 = a2[1] + a2[2] + a2[3];
      if (t1 > t2)
        return 1;
      if (t1 < t2)
        return -1;
      return 0;
    }
    var DATE_TIME_SEPARATOR = /t|\s/i;
    function getDateTime(strictTimeZone) {
      const time = getTime(strictTimeZone);
      return function date_time(str2) {
        const dateTime = str2.split(DATE_TIME_SEPARATOR);
        return dateTime.length === 2 && date2(dateTime[0]) && time(dateTime[1]);
      };
    }
    function compareDateTime(dt1, dt2) {
      if (!(dt1 && dt2))
        return void 0;
      const d1 = new Date(dt1).valueOf();
      const d2 = new Date(dt2).valueOf();
      if (!(d1 && d2))
        return void 0;
      return d1 - d2;
    }
    function compareIsoDateTime(dt1, dt2) {
      if (!(dt1 && dt2))
        return void 0;
      const [d1, t1] = dt1.split(DATE_TIME_SEPARATOR);
      const [d2, t2] = dt2.split(DATE_TIME_SEPARATOR);
      const res = compareDate(d1, d2);
      if (res === void 0)
        return void 0;
      return res || compareTime(t1, t2);
    }
    var NOT_URI_FRAGMENT = /\/|:/;
    var URI = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i;
    function uri(str2) {
      return NOT_URI_FRAGMENT.test(str2) && URI.test(str2);
    }
    var BYTE = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/gm;
    function byte(str2) {
      BYTE.lastIndex = 0;
      return BYTE.test(str2);
    }
    var MIN_INT32 = -(2 ** 31);
    var MAX_INT32 = 2 ** 31 - 1;
    function validateInt32(value2) {
      return Number.isInteger(value2) && value2 <= MAX_INT32 && value2 >= MIN_INT32;
    }
    function validateInt64(value2) {
      return Number.isInteger(value2);
    }
    function validateNumber() {
      return true;
    }
    var Z_ANCHOR = /[^\\]\\Z/;
    function regex2(str2) {
      if (Z_ANCHOR.test(str2))
        return false;
      try {
        new RegExp(str2);
        return true;
      } catch (e) {
        return false;
      }
    }
  }
});

// node_modules/ajv-formats/dist/limit.js
var require_limit = __commonJS({
  "node_modules/ajv-formats/dist/limit.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.formatLimitDefinition = void 0;
    var ajv_1 = require_ajv();
    var codegen_1 = require_codegen();
    var ops = codegen_1.operators;
    var KWDs = {
      formatMaximum: { okStr: "<=", ok: ops.LTE, fail: ops.GT },
      formatMinimum: { okStr: ">=", ok: ops.GTE, fail: ops.LT },
      formatExclusiveMaximum: { okStr: "<", ok: ops.LT, fail: ops.GTE },
      formatExclusiveMinimum: { okStr: ">", ok: ops.GT, fail: ops.LTE }
    };
    var error = {
      message: ({ keyword, schemaCode }) => (0, codegen_1.str)`should be ${KWDs[keyword].okStr} ${schemaCode}`,
      params: ({ keyword, schemaCode }) => (0, codegen_1._)`{comparison: ${KWDs[keyword].okStr}, limit: ${schemaCode}}`
    };
    exports.formatLimitDefinition = {
      keyword: Object.keys(KWDs),
      type: "string",
      schemaType: "string",
      $data: true,
      error,
      code(cxt) {
        const { gen, data, schemaCode, keyword, it } = cxt;
        const { opts, self } = it;
        if (!opts.validateFormats)
          return;
        const fCxt = new ajv_1.KeywordCxt(it, self.RULES.all.format.definition, "format");
        if (fCxt.$data)
          validate$DataFormat();
        else
          validateFormat();
        function validate$DataFormat() {
          const fmts = gen.scopeValue("formats", {
            ref: self.formats,
            code: opts.code.formats
          });
          const fmt = gen.const("fmt", (0, codegen_1._)`${fmts}[${fCxt.schemaCode}]`);
          cxt.fail$data((0, codegen_1.or)((0, codegen_1._)`typeof ${fmt} != "object"`, (0, codegen_1._)`${fmt} instanceof RegExp`, (0, codegen_1._)`typeof ${fmt}.compare != "function"`, compareCode(fmt)));
        }
        function validateFormat() {
          const format = fCxt.schema;
          const fmtDef = self.formats[format];
          if (!fmtDef || fmtDef === true)
            return;
          if (typeof fmtDef != "object" || fmtDef instanceof RegExp || typeof fmtDef.compare != "function") {
            throw new Error(`"${keyword}": format "${format}" does not define "compare" function`);
          }
          const fmt = gen.scopeValue("formats", {
            key: format,
            ref: fmtDef,
            code: opts.code.formats ? (0, codegen_1._)`${opts.code.formats}${(0, codegen_1.getProperty)(format)}` : void 0
          });
          cxt.fail$data(compareCode(fmt));
        }
        function compareCode(fmt) {
          return (0, codegen_1._)`${fmt}.compare(${data}, ${schemaCode}) ${KWDs[keyword].fail} 0`;
        }
      },
      dependencies: ["format"]
    };
    var formatLimitPlugin = (ajv) => {
      ajv.addKeyword(exports.formatLimitDefinition);
      return ajv;
    };
    exports.default = formatLimitPlugin;
  }
});

// node_modules/ajv-formats/dist/index.js
var require_dist = __commonJS({
  "node_modules/ajv-formats/dist/index.js"(exports, module) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var formats_1 = require_formats();
    var limit_1 = require_limit();
    var codegen_1 = require_codegen();
    var fullName = new codegen_1.Name("fullFormats");
    var fastName = new codegen_1.Name("fastFormats");
    var formatsPlugin = (ajv, opts = { keywords: true }) => {
      if (Array.isArray(opts)) {
        addFormats(ajv, opts, formats_1.fullFormats, fullName);
        return ajv;
      }
      const [formats, exportName] = opts.mode === "fast" ? [formats_1.fastFormats, fastName] : [formats_1.fullFormats, fullName];
      const list2 = opts.formats || formats_1.formatNames;
      addFormats(ajv, list2, formats, exportName);
      if (opts.keywords)
        (0, limit_1.default)(ajv);
      return ajv;
    };
    formatsPlugin.get = (name, mode = "full") => {
      const formats = mode === "fast" ? formats_1.fastFormats : formats_1.fullFormats;
      const f = formats[name];
      if (!f)
        throw new Error(`Unknown format "${name}"`);
      return f;
    };
    function addFormats(ajv, list2, fs, exportName) {
      var _a;
      var _b;
      (_a = (_b = ajv.opts.code).formats) !== null && _a !== void 0 ? _a : _b.formats = (0, codegen_1._)`require("ajv-formats/dist/formats").${exportName}`;
      for (const f of list2)
        ajv.addFormat(f, fs[f]);
    }
    module.exports = exports = formatsPlugin;
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = formatsPlugin;
  }
});

// src/main.ts
import { createInterface } from "node:readline";

// src/engine.ts
import { randomInt } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync as readFileSync2, rmSync, statSync } from "node:fs";
import { join as join2, resolve, sep } from "node:path";

// node_modules/@miragari/aigc-capabilities/dist/capabilities/_shared/media-output.js
var value = { type: "string", minLength: 1 };
var field = (name, schema) => ({
  type: "object",
  required: [name],
  properties: { [name]: schema },
  additionalProperties: true
});
var list = (name, description, ...keys) => field(name, {
  type: "array",
  minItems: 1,
  description,
  ...keys.length ? { contains: { anyOf: keys.map((key) => field(key, value)) } } : {}
});
var imageOutput = list("data", "\u56FE\u7247\u5217\u8868\uFF0C\u81F3\u5C11\u4E00\u9879\u5305\u542B Base64 \u6216\u4E0B\u8F7D\u5730\u5740\u3002", "b64_json", "url");
var geminiOutput = list("candidates", "\u6A21\u578B\u751F\u6210\u7684\u5019\u9009\u5185\u5BB9\uFF0C\u4FDD\u7559\u56FE\u50CF\u3001\u6587\u5B57\u548C\u9644\u52A0\u4FE1\u606F\u3002");
var dashScopeImageOutput = field("output", { type: "object", description: "\u767E\u70BC\u8FD4\u56DE\u7684\u591A\u6A21\u6001\u5185\u5BB9\u3002" });
var videoOutput = field("video_url", { ...value, description: "\u751F\u6210\u7684\u89C6\u9891\u5730\u5740\u3002" });
var klingOutput = list("videos", "\u751F\u6210\u7684\u89C6\u9891\u5217\u8868\u3002", "url");
var speechOutput = field("audio_base64", { ...value, description: "\u5408\u6210\u8BED\u97F3\u7684 Base64 \u7F16\u7801\u3002" });
var musicOutput = list("tracks", "\u4E0A\u6E38\u8FD4\u56DE\u7684\u6B4C\u66F2\u5217\u8868\uFF0C\u4FDD\u7559\u6240\u6709\u97F3\u8F68\u5B57\u6BB5\u3002");
var modelOutput = field("model_url", { ...value, description: "\u751F\u6210\u7684 3D \u6A21\u578B\u5730\u5740\u3002" });

// node_modules/@miragari/async-exec/dist/errors.js
var CapabilityError = class extends Error {
  problems;
  constructor(message, problems = []) {
    super(problems.length ? `${message}:
  - ${problems.join("\n  - ")}` : message);
    this.problems = problems;
    this.name = "CapabilityError";
  }
};
var CapabilityNotFoundError = class extends Error {
  constructor(id) {
    super(`Capability "${id}" is not registered`);
    this.name = "CapabilityNotFoundError";
  }
};
var ScenarioError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "ScenarioError";
  }
};
var TemplateError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "TemplateError";
  }
};
var SecretNotFoundError = class extends Error {
  constructor(name, description) {
    super(`Secret "${name}" is not available${description ? ` (${description})` : ""}; provide it through the SecretProvider`);
    this.name = "SecretNotFoundError";
  }
};
var TemplateSyntaxError = class extends TemplateError {
  constructor(message) {
    super(message);
    this.name = "TemplateSyntaxError";
  }
};
var ResolveError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "ResolveError";
  }
};
var ClientRequestConflictError = class extends Error {
  capabilityId;
  clientRequestId;
  scenario;
  constructor(capabilityId, clientRequestId, scenario) {
    super(`A task with clientRequestId "${clientRequestId}" already exists for ${capabilityId}${scenario ? `#${scenario}` : ""}`);
    this.capabilityId = capabilityId;
    this.clientRequestId = clientRequestId;
    this.scenario = scenario;
    this.name = "ClientRequestConflictError";
  }
};
var StoreInUseError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "StoreInUseError";
  }
};
var SubmitRejectedError = class extends Error {
  code;
  httpStatus;
  retryAfterMs;
  details;
  constructor(opts) {
    super(opts.message);
    this.name = "SubmitRejectedError";
    this.code = opts.code;
    this.httpStatus = opts.httpStatus;
    this.retryAfterMs = opts.retryAfterMs;
    this.details = opts.details;
  }
};

// node_modules/@miragari/async-exec/dist/template-lang.js
var ROOTS = /* @__PURE__ */ new Set(["input", "taskId", "remoteId"]);
var IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;
var SEG = /^[A-Za-z0-9_-]+$/;
var RESERVED_LEAD = /* @__PURE__ */ new Set(["=", "#", "^", "/", ">", "!", "&", "{", "%", "@", "$", "|", "*", "~"]);
var short = (s, n = 60) => s.length > n ? `${s.slice(0, n)}\u2026` : s;
function parseRef(content2) {
  let s = content2.trim();
  if (!s)
    throw new TemplateSyntaxError("empty tag {{}}");
  const lead = s[0];
  if (RESERVED_LEAD.has(lead)) {
    throw new TemplateSyntaxError(lead === "=" ? `"{{=\u2026}}" expressions are reserved and not supported yet: {{${short(content2)}}}` : `"{{${lead}\u2026}}" is reserved syntax (conditionals, loops, partials and escapes are not supported): {{${short(content2)}}}`);
  }
  let optional = false;
  if (s.endsWith("?")) {
    optional = true;
    s = s.slice(0, -1);
  }
  const parts = s.split(".");
  const head = parts[0];
  if (!IDENT.test(head)) {
    throw new TemplateSyntaxError(`only variable references are allowed (no expressions, filters, conditionals or loops): {{${short(content2)}}}`);
  }
  if (head === "secret" || head === "config") {
    if (parts.length !== 2 || !SECRET_OK(parts[1])) {
      throw new TemplateSyntaxError(`${head} reference must look like {{${head}.NAME}} (NAME = letters, digits, _): {{${short(content2)}}}`);
    }
    return { kind: head, name: parts[1], optional };
  }
  if (!ROOTS.has(head)) {
    throw new TemplateSyntaxError(`Unknown template variable "${head}" in {{${short(content2)}}} (allowed: input, taskId, remoteId, secret.NAME, config.NAME)`);
  }
  const rest = parts.slice(1);
  for (const seg of rest) {
    if (!SEG.test(seg)) {
      throw new TemplateSyntaxError(`invalid path segment "${seg}" in {{${short(content2)}}}: only variable references are allowed (no expressions, filters, conditionals or loops)`);
    }
  }
  if (head !== "input" && rest.length) {
    throw new TemplateSyntaxError(`"${head}" is a plain string and has no sub-fields: {{${short(content2)}}}`);
  }
  return { kind: "var", root: head, path: rest, optional };
}
var SECRET_OK = (n) => IDENT.test(n);
var cache = /* @__PURE__ */ new Map();
function parseTemplateString(s) {
  const hit = cache.get(s);
  if (hit)
    return hit;
  const segs = [];
  let i = 0;
  for (; ; ) {
    const open2 = s.indexOf("{{", i);
    if (open2 < 0) {
      if (i < s.length)
        segs.push({ type: "text", text: s.slice(i) });
      break;
    }
    if (open2 > i)
      segs.push({ type: "text", text: s.slice(i, open2) });
    const close = s.indexOf("}}", open2 + 2);
    if (close < 0)
      throw new TemplateSyntaxError(`unclosed "{{" at position ${open2} in ${JSON.stringify(short(s))}`);
    const content2 = s.slice(open2 + 2, close);
    if (content2.includes("{{"))
      throw new TemplateSyntaxError(`nested or unclosed "{{" in ${JSON.stringify(short(s))}`);
    segs.push({ type: "tag", source: s.slice(open2, close + 2), ref: parseRef(content2) });
    i = close + 2;
  }
  if (cache.size > 5e3)
    cache.clear();
  cache.set(s, segs);
  return segs;
}
var exactTag = (segs) => segs.length === 1 && segs[0].type === "tag" ? segs[0] : void 0;
var refToString = (r) => r.kind === "secret" || r.kind === "config" ? `${r.kind}.${r.name}` : [r.root, ...r.path].join(".");
var tagText = (r) => `{{${refToString(r)}${r.optional ? "?" : ""}}}`;
function collectRefs(tpl, where, uses, errors) {
  if (typeof tpl === "string") {
    try {
      const segs = parseTemplateString(tpl);
      const exact = exactTag(segs) !== void 0;
      for (const s of segs)
        if (s.type === "tag")
          uses.push({ ref: s.ref, where, exact });
    } catch (e) {
      errors.push(`${where}: ${e.message}`);
    }
  } else if (Array.isArray(tpl)) {
    tpl.forEach((v, i) => collectRefs(v, `${where}[${i}]`, uses, errors));
  } else if (tpl !== null && typeof tpl === "object") {
    for (const [k, v] of Object.entries(tpl))
      collectRefs(v, `${where}.${k}`, uses, errors);
  }
}

// node_modules/jsonpath-plus/dist/index-node-esm.js
import vm from "vm";
var Hooks = class {
  /**
   * @callback HookCallback
   * @this {*|Jsep} this
   * @param {Jsep} env
   * @returns: void
   */
  /**
   * Adds the given callback to the list of callbacks for the given hook.
   *
   * The callback will be invoked when the hook it is registered for is run.
   *
   * One callback function can be registered to multiple hooks and the same hook multiple times.
   *
   * @param {string|object} name The name of the hook, or an object of callbacks keyed by name
   * @param {HookCallback|boolean} callback The callback function which is given environment variables.
   * @param {?boolean} [first=false] Will add the hook to the top of the list (defaults to the bottom)
   * @public
   */
  add(name, callback, first) {
    if (typeof arguments[0] != "string") {
      for (let name2 in arguments[0]) {
        this.add(name2, arguments[0][name2], arguments[1]);
      }
    } else {
      (Array.isArray(name) ? name : [name]).forEach(function(name2) {
        this[name2] = this[name2] || [];
        if (callback) {
          this[name2][first ? "unshift" : "push"](callback);
        }
      }, this);
    }
  }
  /**
   * Runs a hook invoking all registered callbacks with the given environment variables.
   *
   * Callbacks will be invoked synchronously and in the order in which they were registered.
   *
   * @param {string} name The name of the hook.
   * @param {Object<string, any>} env The environment variables of the hook passed to all callbacks registered.
   * @public
   */
  run(name, env) {
    this[name] = this[name] || [];
    this[name].forEach(function(callback) {
      callback.call(env && env.context ? env.context : env, env);
    });
  }
};
var Plugins = class {
  constructor(jsep2) {
    this.jsep = jsep2;
    this.registered = {};
  }
  /**
   * @callback PluginSetup
   * @this {Jsep} jsep
   * @returns: void
   */
  /**
   * Adds the given plugin(s) to the registry
   *
   * @param {object} plugins
   * @param {string} plugins.name The name of the plugin
   * @param {PluginSetup} plugins.init The init function
   * @public
   */
  register(...plugins) {
    plugins.forEach((plugin2) => {
      if (typeof plugin2 !== "object" || !plugin2.name || !plugin2.init) {
        throw new Error("Invalid JSEP plugin format");
      }
      if (this.registered[plugin2.name]) {
        return;
      }
      plugin2.init(this.jsep);
      this.registered[plugin2.name] = plugin2;
    });
  }
};
var Jsep = class _Jsep {
  /**
   * @returns {string}
   */
  static get version() {
    return "1.4.0";
  }
  /**
   * @returns {string}
   */
  static toString() {
    return "JavaScript Expression Parser (JSEP) v" + _Jsep.version;
  }
  // ==================== CONFIG ================================
  /**
   * @method addUnaryOp
   * @param {string} op_name The name of the unary op to add
   * @returns {Jsep}
   */
  static addUnaryOp(op_name) {
    _Jsep.max_unop_len = Math.max(op_name.length, _Jsep.max_unop_len);
    _Jsep.unary_ops[op_name] = 1;
    return _Jsep;
  }
  /**
   * @method jsep.addBinaryOp
   * @param {string} op_name The name of the binary op to add
   * @param {number} precedence The precedence of the binary op (can be a float). Higher number = higher precedence
   * @param {boolean} [isRightAssociative=false] whether operator is right-associative
   * @returns {Jsep}
   */
  static addBinaryOp(op_name, precedence, isRightAssociative) {
    _Jsep.max_binop_len = Math.max(op_name.length, _Jsep.max_binop_len);
    _Jsep.binary_ops[op_name] = precedence;
    if (isRightAssociative) {
      _Jsep.right_associative.add(op_name);
    } else {
      _Jsep.right_associative.delete(op_name);
    }
    return _Jsep;
  }
  /**
   * @method addIdentifierChar
   * @param {string} char The additional character to treat as a valid part of an identifier
   * @returns {Jsep}
   */
  static addIdentifierChar(char) {
    _Jsep.additional_identifier_chars.add(char);
    return _Jsep;
  }
  /**
   * @method addLiteral
   * @param {string} literal_name The name of the literal to add
   * @param {*} literal_value The value of the literal
   * @returns {Jsep}
   */
  static addLiteral(literal_name, literal_value) {
    _Jsep.literals[literal_name] = literal_value;
    return _Jsep;
  }
  /**
   * @method removeUnaryOp
   * @param {string} op_name The name of the unary op to remove
   * @returns {Jsep}
   */
  static removeUnaryOp(op_name) {
    delete _Jsep.unary_ops[op_name];
    if (op_name.length === _Jsep.max_unop_len) {
      _Jsep.max_unop_len = _Jsep.getMaxKeyLen(_Jsep.unary_ops);
    }
    return _Jsep;
  }
  /**
   * @method removeAllUnaryOps
   * @returns {Jsep}
   */
  static removeAllUnaryOps() {
    _Jsep.unary_ops = {};
    _Jsep.max_unop_len = 0;
    return _Jsep;
  }
  /**
   * @method removeIdentifierChar
   * @param {string} char The additional character to stop treating as a valid part of an identifier
   * @returns {Jsep}
   */
  static removeIdentifierChar(char) {
    _Jsep.additional_identifier_chars.delete(char);
    return _Jsep;
  }
  /**
   * @method removeBinaryOp
   * @param {string} op_name The name of the binary op to remove
   * @returns {Jsep}
   */
  static removeBinaryOp(op_name) {
    delete _Jsep.binary_ops[op_name];
    if (op_name.length === _Jsep.max_binop_len) {
      _Jsep.max_binop_len = _Jsep.getMaxKeyLen(_Jsep.binary_ops);
    }
    _Jsep.right_associative.delete(op_name);
    return _Jsep;
  }
  /**
   * @method removeAllBinaryOps
   * @returns {Jsep}
   */
  static removeAllBinaryOps() {
    _Jsep.binary_ops = {};
    _Jsep.max_binop_len = 0;
    return _Jsep;
  }
  /**
   * @method removeLiteral
   * @param {string} literal_name The name of the literal to remove
   * @returns {Jsep}
   */
  static removeLiteral(literal_name) {
    delete _Jsep.literals[literal_name];
    return _Jsep;
  }
  /**
   * @method removeAllLiterals
   * @returns {Jsep}
   */
  static removeAllLiterals() {
    _Jsep.literals = {};
    return _Jsep;
  }
  // ==================== END CONFIG ============================
  /**
   * @returns {string}
   */
  get char() {
    return this.expr.charAt(this.index);
  }
  /**
   * @returns {number}
   */
  get code() {
    return this.expr.charCodeAt(this.index);
  }
  /**
   * @param {string} expr a string with the passed in express
   * @returns Jsep
   */
  constructor(expr) {
    this.expr = expr;
    this.index = 0;
  }
  /**
   * static top-level parser
   * @returns {jsep.Expression}
   */
  static parse(expr) {
    return new _Jsep(expr).parse();
  }
  /**
   * Get the longest key length of any object
   * @param {object} obj
   * @returns {number}
   */
  static getMaxKeyLen(obj) {
    return Math.max(0, ...Object.keys(obj).map((k) => k.length));
  }
  /**
   * `ch` is a character code in the next three functions
   * @param {number} ch
   * @returns {boolean}
   */
  static isDecimalDigit(ch) {
    return ch >= 48 && ch <= 57;
  }
  /**
   * Returns the precedence of a binary operator or `0` if it isn't a binary operator. Can be float.
   * @param {string} op_val
   * @returns {number}
   */
  static binaryPrecedence(op_val) {
    return _Jsep.binary_ops[op_val] || 0;
  }
  /**
   * Looks for start of identifier
   * @param {number} ch
   * @returns {boolean}
   */
  static isIdentifierStart(ch) {
    return ch >= 65 && ch <= 90 || // A...Z
    ch >= 97 && ch <= 122 || // a...z
    ch >= 128 && !_Jsep.binary_ops[String.fromCharCode(ch)] || // any non-ASCII that is not an operator
    _Jsep.additional_identifier_chars.has(String.fromCharCode(ch));
  }
  /**
   * @param {number} ch
   * @returns {boolean}
   */
  static isIdentifierPart(ch) {
    return _Jsep.isIdentifierStart(ch) || _Jsep.isDecimalDigit(ch);
  }
  /**
   * throw error at index of the expression
   * @param {string} message
   * @throws
   */
  throwError(message) {
    const error = new Error(message + " at character " + this.index);
    error.index = this.index;
    error.description = message;
    throw error;
  }
  /**
   * Run a given hook
   * @param {string} name
   * @param {jsep.Expression|false} [node]
   * @returns {?jsep.Expression}
   */
  runHook(name, node) {
    if (_Jsep.hooks[name]) {
      const env = {
        context: this,
        node
      };
      _Jsep.hooks.run(name, env);
      return env.node;
    }
    return node;
  }
  /**
   * Runs a given hook until one returns a node
   * @param {string} name
   * @returns {?jsep.Expression}
   */
  searchHook(name) {
    if (_Jsep.hooks[name]) {
      const env = {
        context: this
      };
      _Jsep.hooks[name].find(function(callback) {
        callback.call(env.context, env);
        return env.node;
      });
      return env.node;
    }
  }
  /**
   * Push `index` up to the next non-space character
   */
  gobbleSpaces() {
    let ch = this.code;
    while (ch === _Jsep.SPACE_CODE || ch === _Jsep.TAB_CODE || ch === _Jsep.LF_CODE || ch === _Jsep.CR_CODE) {
      ch = this.expr.charCodeAt(++this.index);
    }
    this.runHook("gobble-spaces");
  }
  /**
   * Top-level method to parse all expressions and returns compound or single node
   * @returns {jsep.Expression}
   */
  parse() {
    this.runHook("before-all");
    const nodes = this.gobbleExpressions();
    const node = nodes.length === 1 ? nodes[0] : {
      type: _Jsep.COMPOUND,
      body: nodes
    };
    return this.runHook("after-all", node);
  }
  /**
   * top-level parser (but can be reused within as well)
   * @param {number} [untilICode]
   * @returns {jsep.Expression[]}
   */
  gobbleExpressions(untilICode) {
    let nodes = [], ch_i, node;
    while (this.index < this.expr.length) {
      ch_i = this.code;
      if (ch_i === _Jsep.SEMCOL_CODE || ch_i === _Jsep.COMMA_CODE) {
        this.index++;
      } else {
        if (node = this.gobbleExpression()) {
          nodes.push(node);
        } else if (this.index < this.expr.length) {
          if (ch_i === untilICode) {
            break;
          }
          this.throwError('Unexpected "' + this.char + '"');
        }
      }
    }
    return nodes;
  }
  /**
   * The main parsing function.
   * @returns {?jsep.Expression}
   */
  gobbleExpression() {
    const node = this.searchHook("gobble-expression") || this.gobbleBinaryExpression();
    this.gobbleSpaces();
    return this.runHook("after-expression", node);
  }
  /**
   * Search for the operation portion of the string (e.g. `+`, `===`)
   * Start by taking the longest possible binary operations (3 characters: `===`, `!==`, `>>>`)
   * and move down from 3 to 2 to 1 character until a matching binary operation is found
   * then, return that binary operation
   * @returns {string|boolean}
   */
  gobbleBinaryOp() {
    this.gobbleSpaces();
    let to_check = this.expr.substr(this.index, _Jsep.max_binop_len);
    let tc_len = to_check.length;
    while (tc_len > 0) {
      if (_Jsep.binary_ops.hasOwnProperty(to_check) && (!_Jsep.isIdentifierStart(this.code) || this.index + to_check.length < this.expr.length && !_Jsep.isIdentifierPart(this.expr.charCodeAt(this.index + to_check.length)))) {
        this.index += tc_len;
        return to_check;
      }
      to_check = to_check.substr(0, --tc_len);
    }
    return false;
  }
  /**
   * This function is responsible for gobbling an individual expression,
   * e.g. `1`, `1+2`, `a+(b*2)-Math.sqrt(2)`
   * @returns {?jsep.BinaryExpression}
   */
  gobbleBinaryExpression() {
    let node, biop, prec, stack, biop_info, left, right, i, cur_biop;
    left = this.gobbleToken();
    if (!left) {
      return left;
    }
    biop = this.gobbleBinaryOp();
    if (!biop) {
      return left;
    }
    biop_info = {
      value: biop,
      prec: _Jsep.binaryPrecedence(biop),
      right_a: _Jsep.right_associative.has(biop)
    };
    right = this.gobbleToken();
    if (!right) {
      this.throwError("Expected expression after " + biop);
    }
    stack = [left, biop_info, right];
    while (biop = this.gobbleBinaryOp()) {
      prec = _Jsep.binaryPrecedence(biop);
      if (prec === 0) {
        this.index -= biop.length;
        break;
      }
      biop_info = {
        value: biop,
        prec,
        right_a: _Jsep.right_associative.has(biop)
      };
      cur_biop = biop;
      const comparePrev = (prev) => biop_info.right_a && prev.right_a ? prec > prev.prec : prec <= prev.prec;
      while (stack.length > 2 && comparePrev(stack[stack.length - 2])) {
        right = stack.pop();
        biop = stack.pop().value;
        left = stack.pop();
        node = {
          type: _Jsep.BINARY_EXP,
          operator: biop,
          left,
          right
        };
        stack.push(node);
      }
      node = this.gobbleToken();
      if (!node) {
        this.throwError("Expected expression after " + cur_biop);
      }
      stack.push(biop_info, node);
    }
    i = stack.length - 1;
    node = stack[i];
    while (i > 1) {
      node = {
        type: _Jsep.BINARY_EXP,
        operator: stack[i - 1].value,
        left: stack[i - 2],
        right: node
      };
      i -= 2;
    }
    return node;
  }
  /**
   * An individual part of a binary expression:
   * e.g. `foo.bar(baz)`, `1`, `"abc"`, `(a % 2)` (because it's in parenthesis)
   * @returns {boolean|jsep.Expression}
   */
  gobbleToken() {
    let ch, to_check, tc_len, node;
    this.gobbleSpaces();
    node = this.searchHook("gobble-token");
    if (node) {
      return this.runHook("after-token", node);
    }
    ch = this.code;
    if (_Jsep.isDecimalDigit(ch) || ch === _Jsep.PERIOD_CODE) {
      return this.gobbleNumericLiteral();
    }
    if (ch === _Jsep.SQUOTE_CODE || ch === _Jsep.DQUOTE_CODE) {
      node = this.gobbleStringLiteral();
    } else if (ch === _Jsep.OBRACK_CODE) {
      node = this.gobbleArray();
    } else {
      to_check = this.expr.substr(this.index, _Jsep.max_unop_len);
      tc_len = to_check.length;
      while (tc_len > 0) {
        if (_Jsep.unary_ops.hasOwnProperty(to_check) && (!_Jsep.isIdentifierStart(this.code) || this.index + to_check.length < this.expr.length && !_Jsep.isIdentifierPart(this.expr.charCodeAt(this.index + to_check.length)))) {
          this.index += tc_len;
          const argument = this.gobbleToken();
          if (!argument) {
            this.throwError("missing unaryOp argument");
          }
          return this.runHook("after-token", {
            type: _Jsep.UNARY_EXP,
            operator: to_check,
            argument,
            prefix: true
          });
        }
        to_check = to_check.substr(0, --tc_len);
      }
      if (_Jsep.isIdentifierStart(ch)) {
        node = this.gobbleIdentifier();
        if (_Jsep.literals.hasOwnProperty(node.name)) {
          node = {
            type: _Jsep.LITERAL,
            value: _Jsep.literals[node.name],
            raw: node.name
          };
        } else if (node.name === _Jsep.this_str) {
          node = {
            type: _Jsep.THIS_EXP
          };
        }
      } else if (ch === _Jsep.OPAREN_CODE) {
        node = this.gobbleGroup();
      }
    }
    if (!node) {
      return this.runHook("after-token", false);
    }
    node = this.gobbleTokenProperty(node);
    return this.runHook("after-token", node);
  }
  /**
   * Gobble properties of of identifiers/strings/arrays/groups.
   * e.g. `foo`, `bar.baz`, `foo['bar'].baz`
   * It also gobbles function calls:
   * e.g. `Math.acos(obj.angle)`
   * @param {jsep.Expression} node
   * @returns {jsep.Expression}
   */
  gobbleTokenProperty(node) {
    this.gobbleSpaces();
    let ch = this.code;
    while (ch === _Jsep.PERIOD_CODE || ch === _Jsep.OBRACK_CODE || ch === _Jsep.OPAREN_CODE || ch === _Jsep.QUMARK_CODE) {
      let optional;
      if (ch === _Jsep.QUMARK_CODE) {
        if (this.expr.charCodeAt(this.index + 1) !== _Jsep.PERIOD_CODE) {
          break;
        }
        optional = true;
        this.index += 2;
        this.gobbleSpaces();
        ch = this.code;
      }
      this.index++;
      if (ch === _Jsep.OBRACK_CODE) {
        node = {
          type: _Jsep.MEMBER_EXP,
          computed: true,
          object: node,
          property: this.gobbleExpression()
        };
        if (!node.property) {
          this.throwError('Unexpected "' + this.char + '"');
        }
        this.gobbleSpaces();
        ch = this.code;
        if (ch !== _Jsep.CBRACK_CODE) {
          this.throwError("Unclosed [");
        }
        this.index++;
      } else if (ch === _Jsep.OPAREN_CODE) {
        node = {
          type: _Jsep.CALL_EXP,
          "arguments": this.gobbleArguments(_Jsep.CPAREN_CODE),
          callee: node
        };
      } else if (ch === _Jsep.PERIOD_CODE || optional) {
        if (optional) {
          this.index--;
        }
        this.gobbleSpaces();
        node = {
          type: _Jsep.MEMBER_EXP,
          computed: false,
          object: node,
          property: this.gobbleIdentifier()
        };
      }
      if (optional) {
        node.optional = true;
      }
      this.gobbleSpaces();
      ch = this.code;
    }
    return node;
  }
  /**
   * Parse simple numeric literals: `12`, `3.4`, `.5`. Do this by using a string to
   * keep track of everything in the numeric literal and then calling `parseFloat` on that string
   * @returns {jsep.Literal}
   */
  gobbleNumericLiteral() {
    let number = "", ch, chCode;
    while (_Jsep.isDecimalDigit(this.code)) {
      number += this.expr.charAt(this.index++);
    }
    if (this.code === _Jsep.PERIOD_CODE) {
      number += this.expr.charAt(this.index++);
      while (_Jsep.isDecimalDigit(this.code)) {
        number += this.expr.charAt(this.index++);
      }
    }
    ch = this.char;
    if (ch === "e" || ch === "E") {
      number += this.expr.charAt(this.index++);
      ch = this.char;
      if (ch === "+" || ch === "-") {
        number += this.expr.charAt(this.index++);
      }
      while (_Jsep.isDecimalDigit(this.code)) {
        number += this.expr.charAt(this.index++);
      }
      if (!_Jsep.isDecimalDigit(this.expr.charCodeAt(this.index - 1))) {
        this.throwError("Expected exponent (" + number + this.char + ")");
      }
    }
    chCode = this.code;
    if (_Jsep.isIdentifierStart(chCode)) {
      this.throwError("Variable names cannot start with a number (" + number + this.char + ")");
    } else if (chCode === _Jsep.PERIOD_CODE || number.length === 1 && number.charCodeAt(0) === _Jsep.PERIOD_CODE) {
      this.throwError("Unexpected period");
    }
    return {
      type: _Jsep.LITERAL,
      value: parseFloat(number),
      raw: number
    };
  }
  /**
   * Parses a string literal, staring with single or double quotes with basic support for escape codes
   * e.g. `"hello world"`, `'this is\nJSEP'`
   * @returns {jsep.Literal}
   */
  gobbleStringLiteral() {
    let str2 = "";
    const startIndex = this.index;
    const quote = this.expr.charAt(this.index++);
    let closed = false;
    while (this.index < this.expr.length) {
      let ch = this.expr.charAt(this.index++);
      if (ch === quote) {
        closed = true;
        break;
      } else if (ch === "\\") {
        ch = this.expr.charAt(this.index++);
        switch (ch) {
          case "n":
            str2 += "\n";
            break;
          case "r":
            str2 += "\r";
            break;
          case "t":
            str2 += "	";
            break;
          case "b":
            str2 += "\b";
            break;
          case "f":
            str2 += "\f";
            break;
          case "v":
            str2 += "\v";
            break;
          default:
            str2 += ch;
        }
      } else {
        str2 += ch;
      }
    }
    if (!closed) {
      this.throwError('Unclosed quote after "' + str2 + '"');
    }
    return {
      type: _Jsep.LITERAL,
      value: str2,
      raw: this.expr.substring(startIndex, this.index)
    };
  }
  /**
   * Gobbles only identifiers
   * e.g.: `foo`, `_value`, `$x1`
   * Also, this function checks if that identifier is a literal:
   * (e.g. `true`, `false`, `null`) or `this`
   * @returns {jsep.Identifier}
   */
  gobbleIdentifier() {
    let ch = this.code, start = this.index;
    if (_Jsep.isIdentifierStart(ch)) {
      this.index++;
    } else {
      this.throwError("Unexpected " + this.char);
    }
    while (this.index < this.expr.length) {
      ch = this.code;
      if (_Jsep.isIdentifierPart(ch)) {
        this.index++;
      } else {
        break;
      }
    }
    return {
      type: _Jsep.IDENTIFIER,
      name: this.expr.slice(start, this.index)
    };
  }
  /**
   * Gobbles a list of arguments within the context of a function call
   * or array literal. This function also assumes that the opening character
   * `(` or `[` has already been gobbled, and gobbles expressions and commas
   * until the terminator character `)` or `]` is encountered.
   * e.g. `foo(bar, baz)`, `my_func()`, or `[bar, baz]`
   * @param {number} termination
   * @returns {jsep.Expression[]}
   */
  gobbleArguments(termination) {
    const args = [];
    let closed = false;
    let separator_count = 0;
    while (this.index < this.expr.length) {
      this.gobbleSpaces();
      let ch_i = this.code;
      if (ch_i === termination) {
        closed = true;
        this.index++;
        if (termination === _Jsep.CPAREN_CODE && separator_count && separator_count >= args.length) {
          this.throwError("Unexpected token " + String.fromCharCode(termination));
        }
        break;
      } else if (ch_i === _Jsep.COMMA_CODE) {
        this.index++;
        separator_count++;
        if (separator_count !== args.length) {
          if (termination === _Jsep.CPAREN_CODE) {
            this.throwError("Unexpected token ,");
          } else if (termination === _Jsep.CBRACK_CODE) {
            for (let arg = args.length; arg < separator_count; arg++) {
              args.push(null);
            }
          }
        }
      } else if (args.length !== separator_count && separator_count !== 0) {
        this.throwError("Expected comma");
      } else {
        const node = this.gobbleExpression();
        if (!node || node.type === _Jsep.COMPOUND) {
          this.throwError("Expected comma");
        }
        args.push(node);
      }
    }
    if (!closed) {
      this.throwError("Expected " + String.fromCharCode(termination));
    }
    return args;
  }
  /**
   * Responsible for parsing a group of things within parentheses `()`
   * that have no identifier in front (so not a function call)
   * This function assumes that it needs to gobble the opening parenthesis
   * and then tries to gobble everything within that parenthesis, assuming
   * that the next thing it should see is the close parenthesis. If not,
   * then the expression probably doesn't have a `)`
   * @returns {boolean|jsep.Expression}
   */
  gobbleGroup() {
    this.index++;
    let nodes = this.gobbleExpressions(_Jsep.CPAREN_CODE);
    if (this.code === _Jsep.CPAREN_CODE) {
      this.index++;
      if (nodes.length === 1) {
        return nodes[0];
      } else if (!nodes.length) {
        return false;
      } else {
        return {
          type: _Jsep.SEQUENCE_EXP,
          expressions: nodes
        };
      }
    } else {
      this.throwError("Unclosed (");
    }
  }
  /**
   * Responsible for parsing Array literals `[1, 2, 3]`
   * This function assumes that it needs to gobble the opening bracket
   * and then tries to gobble the expressions as arguments.
   * @returns {jsep.ArrayExpression}
   */
  gobbleArray() {
    this.index++;
    return {
      type: _Jsep.ARRAY_EXP,
      elements: this.gobbleArguments(_Jsep.CBRACK_CODE)
    };
  }
};
var hooks = new Hooks();
Object.assign(Jsep, {
  hooks,
  plugins: new Plugins(Jsep),
  // Node Types
  // ----------
  // This is the full set of types that any JSEP node can be.
  // Store them here to save space when minified
  COMPOUND: "Compound",
  SEQUENCE_EXP: "SequenceExpression",
  IDENTIFIER: "Identifier",
  MEMBER_EXP: "MemberExpression",
  LITERAL: "Literal",
  THIS_EXP: "ThisExpression",
  CALL_EXP: "CallExpression",
  UNARY_EXP: "UnaryExpression",
  BINARY_EXP: "BinaryExpression",
  ARRAY_EXP: "ArrayExpression",
  TAB_CODE: 9,
  LF_CODE: 10,
  CR_CODE: 13,
  SPACE_CODE: 32,
  PERIOD_CODE: 46,
  // '.'
  COMMA_CODE: 44,
  // ','
  SQUOTE_CODE: 39,
  // single quote
  DQUOTE_CODE: 34,
  // double quotes
  OPAREN_CODE: 40,
  // (
  CPAREN_CODE: 41,
  // )
  OBRACK_CODE: 91,
  // [
  CBRACK_CODE: 93,
  // ]
  QUMARK_CODE: 63,
  // ?
  SEMCOL_CODE: 59,
  // ;
  COLON_CODE: 58,
  // :
  // Operations
  // ----------
  // Use a quickly-accessible map to store all of the unary operators
  // Values are set to `1` (it really doesn't matter)
  unary_ops: {
    "-": 1,
    "!": 1,
    "~": 1,
    "+": 1
  },
  // Also use a map for the binary operations but set their values to their
  // binary precedence for quick reference (higher number = higher precedence)
  // see [Order of operations](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_Precedence)
  binary_ops: {
    "||": 1,
    "??": 1,
    "&&": 2,
    "|": 3,
    "^": 4,
    "&": 5,
    "==": 6,
    "!=": 6,
    "===": 6,
    "!==": 6,
    "<": 7,
    ">": 7,
    "<=": 7,
    ">=": 7,
    "<<": 8,
    ">>": 8,
    ">>>": 8,
    "+": 9,
    "-": 9,
    "*": 10,
    "/": 10,
    "%": 10,
    "**": 11
  },
  // sets specific binary_ops as right-associative
  right_associative: /* @__PURE__ */ new Set(["**"]),
  // Additional valid identifier chars, apart from a-z, A-Z and 0-9 (except on the starting char)
  additional_identifier_chars: /* @__PURE__ */ new Set(["$", "_"]),
  // Literals
  // ----------
  // Store the values to return for the various literals we may encounter
  literals: {
    "true": true,
    "false": false,
    "null": null
  },
  // Except for `this`, which is special. This could be changed to something like `'self'` as well
  this_str: "this"
});
Jsep.max_unop_len = Jsep.getMaxKeyLen(Jsep.unary_ops);
Jsep.max_binop_len = Jsep.getMaxKeyLen(Jsep.binary_ops);
var jsep = (expr) => new Jsep(expr).parse();
var stdClassProps = Object.getOwnPropertyNames(class Test {
});
Object.getOwnPropertyNames(Jsep).filter((prop) => !stdClassProps.includes(prop) && jsep[prop] === void 0).forEach((m) => {
  jsep[m] = Jsep[m];
});
jsep.Jsep = Jsep;
var CONDITIONAL_EXP = "ConditionalExpression";
var ternary = {
  name: "ternary",
  init(jsep2) {
    jsep2.hooks.add("after-expression", function gobbleTernary(env) {
      if (env.node && this.code === jsep2.QUMARK_CODE) {
        this.index++;
        const test = env.node;
        const consequent = this.gobbleExpression();
        if (!consequent) {
          this.throwError("Expected expression");
        }
        this.gobbleSpaces();
        if (this.code === jsep2.COLON_CODE) {
          this.index++;
          const alternate = this.gobbleExpression();
          if (!alternate) {
            this.throwError("Expected expression");
          }
          env.node = {
            type: CONDITIONAL_EXP,
            test,
            consequent,
            alternate
          };
          if (test.operator && jsep2.binary_ops[test.operator] <= 0.9) {
            let newTest = test;
            while (newTest.right.operator && jsep2.binary_ops[newTest.right.operator] <= 0.9) {
              newTest = newTest.right;
            }
            env.node.test = newTest.right;
            newTest.right = env.node;
            env.node = test;
          }
        } else {
          this.throwError("Expected :");
        }
      }
    });
  }
};
jsep.plugins.register(ternary);
var FSLASH_CODE = 47;
var BSLASH_CODE = 92;
var index = {
  name: "regex",
  init(jsep2) {
    jsep2.hooks.add("gobble-token", function gobbleRegexLiteral(env) {
      if (this.code === FSLASH_CODE) {
        const patternIndex = ++this.index;
        let inCharSet = false;
        while (this.index < this.expr.length) {
          if (this.code === FSLASH_CODE && !inCharSet) {
            const pattern = this.expr.slice(patternIndex, this.index);
            let flags = "";
            while (++this.index < this.expr.length) {
              const code = this.code;
              if (code >= 97 && code <= 122 || code >= 65 && code <= 90 || code >= 48 && code <= 57) {
                flags += this.char;
              } else {
                break;
              }
            }
            let value2;
            try {
              value2 = new RegExp(pattern, flags);
            } catch (e) {
              this.throwError(e.message);
            }
            env.node = {
              type: jsep2.LITERAL,
              value: value2,
              raw: this.expr.slice(patternIndex - 1, this.index)
            };
            env.node = this.gobbleTokenProperty(env.node);
            return env.node;
          }
          if (this.code === jsep2.OBRACK_CODE) {
            inCharSet = true;
          } else if (inCharSet && this.code === jsep2.CBRACK_CODE) {
            inCharSet = false;
          }
          this.index += this.code === BSLASH_CODE ? 2 : 1;
        }
        this.throwError("Unclosed Regex");
      }
    });
  }
};
var PLUS_CODE = 43;
var MINUS_CODE = 45;
var plugin = {
  name: "assignment",
  assignmentOperators: /* @__PURE__ */ new Set(["=", "*=", "**=", "/=", "%=", "+=", "-=", "<<=", ">>=", ">>>=", "&=", "^=", "|=", "||=", "&&=", "??="]),
  updateOperators: [PLUS_CODE, MINUS_CODE],
  assignmentPrecedence: 0.9,
  init(jsep2) {
    const updateNodeTypes = [jsep2.IDENTIFIER, jsep2.MEMBER_EXP];
    plugin.assignmentOperators.forEach((op) => jsep2.addBinaryOp(op, plugin.assignmentPrecedence, true));
    jsep2.hooks.add("gobble-token", function gobbleUpdatePrefix(env) {
      const code = this.code;
      if (plugin.updateOperators.some((c) => c === code && c === this.expr.charCodeAt(this.index + 1))) {
        this.index += 2;
        env.node = {
          type: "UpdateExpression",
          operator: code === PLUS_CODE ? "++" : "--",
          argument: this.gobbleTokenProperty(this.gobbleIdentifier()),
          prefix: true
        };
        if (!env.node.argument || !updateNodeTypes.includes(env.node.argument.type)) {
          this.throwError(`Unexpected ${env.node.operator}`);
        }
      }
    });
    jsep2.hooks.add("after-token", function gobbleUpdatePostfix(env) {
      if (env.node) {
        const code = this.code;
        if (plugin.updateOperators.some((c) => c === code && c === this.expr.charCodeAt(this.index + 1))) {
          if (!updateNodeTypes.includes(env.node.type)) {
            this.throwError(`Unexpected ${env.node.operator}`);
          }
          this.index += 2;
          env.node = {
            type: "UpdateExpression",
            operator: code === PLUS_CODE ? "++" : "--",
            argument: env.node,
            prefix: false
          };
        }
      }
    });
    jsep2.hooks.add("after-expression", function gobbleAssignment(env) {
      if (env.node) {
        updateBinariesToAssignments(env.node);
      }
    });
    function updateBinariesToAssignments(node) {
      if (plugin.assignmentOperators.has(node.operator)) {
        node.type = "AssignmentExpression";
        updateBinariesToAssignments(node.left);
        updateBinariesToAssignments(node.right);
      } else if (!node.operator) {
        Object.values(node).forEach((val) => {
          if (val && typeof val === "object") {
            updateBinariesToAssignments(val);
          }
        });
      }
    }
  }
};
jsep.plugins.register(index, plugin);
jsep.addUnaryOp("typeof");
jsep.addUnaryOp("void");
jsep.addLiteral("null", null);
jsep.addLiteral("undefined", void 0);
var BLOCKED_PROTO_PROPERTIES = /* @__PURE__ */ new Set(["constructor", "__proto__", "__defineGetter__", "__defineSetter__", "__lookupGetter__", "__lookupSetter__"]);
var SafeEval = {
  /**
   * @param {jsep.Expression} ast
   * @param {Record<string, any>} subs
   */
  evalAst(ast, subs) {
    switch (ast.type) {
      case "BinaryExpression":
      case "LogicalExpression":
        return SafeEval.evalBinaryExpression(ast, subs);
      case "Compound":
        return SafeEval.evalCompound(ast, subs);
      case "ConditionalExpression":
        return SafeEval.evalConditionalExpression(ast, subs);
      case "Identifier":
        return SafeEval.evalIdentifier(ast, subs);
      case "Literal":
        return SafeEval.evalLiteral(ast, subs);
      case "MemberExpression":
        return SafeEval.evalMemberExpression(ast, subs);
      case "UnaryExpression":
        return SafeEval.evalUnaryExpression(ast, subs);
      case "ArrayExpression":
        return SafeEval.evalArrayExpression(ast, subs);
      case "CallExpression":
        return SafeEval.evalCallExpression(ast, subs);
      case "AssignmentExpression":
        return SafeEval.evalAssignmentExpression(ast, subs);
      default:
        throw SyntaxError("Unexpected expression", ast);
    }
  },
  evalBinaryExpression(ast, subs) {
    const result = {
      "||": (a, b) => a || b(),
      "&&": (a, b) => a && b(),
      "|": (a, b) => a | b(),
      "^": (a, b) => a ^ b(),
      "&": (a, b) => a & b(),
      // eslint-disable-next-line eqeqeq -- API
      "==": (a, b) => a == b(),
      // eslint-disable-next-line eqeqeq -- API
      "!=": (a, b) => a != b(),
      "===": (a, b) => a === b(),
      "!==": (a, b) => a !== b(),
      "<": (a, b) => a < b(),
      ">": (a, b) => a > b(),
      "<=": (a, b) => a <= b(),
      ">=": (a, b) => a >= b(),
      "<<": (a, b) => a << b(),
      ">>": (a, b) => a >> b(),
      ">>>": (a, b) => a >>> b(),
      "+": (a, b) => a + b(),
      "-": (a, b) => a - b(),
      "*": (a, b) => a * b(),
      "/": (a, b) => a / b(),
      "%": (a, b) => a % b()
    }[ast.operator](SafeEval.evalAst(ast.left, subs), () => SafeEval.evalAst(ast.right, subs));
    return result;
  },
  evalCompound(ast, subs) {
    let last;
    for (let i = 0; i < ast.body.length; i++) {
      if (ast.body[i].type === "Identifier" && ["var", "let", "const"].includes(ast.body[i].name) && ast.body[i + 1] && ast.body[i + 1].type === "AssignmentExpression") {
        i += 1;
      }
      const expr = ast.body[i];
      last = SafeEval.evalAst(expr, subs);
    }
    return last;
  },
  evalConditionalExpression(ast, subs) {
    if (SafeEval.evalAst(ast.test, subs)) {
      return SafeEval.evalAst(ast.consequent, subs);
    }
    return SafeEval.evalAst(ast.alternate, subs);
  },
  evalIdentifier(ast, subs) {
    if (Object.hasOwn(subs, ast.name)) {
      return subs[ast.name];
    }
    throw ReferenceError(`${ast.name} is not defined`);
  },
  evalLiteral(ast) {
    return ast.value;
  },
  evalMemberExpression(ast, subs) {
    const prop = String(
      // NOTE: `String(value)` throws error when
      // value has overwritten the toString method to return non-string
      // i.e. `value = {toString: () => []}`
      ast.computed ? SafeEval.evalAst(ast.property) : ast.property.name
      // `object.property` property is Identifier
    );
    const obj = SafeEval.evalAst(ast.object, subs);
    if (obj === void 0 || obj === null) {
      throw TypeError(`Cannot read properties of ${obj} (reading '${prop}')`);
    }
    if (!Object.hasOwn(obj, prop) && BLOCKED_PROTO_PROPERTIES.has(prop)) {
      throw TypeError(`Cannot read properties of ${obj} (reading '${prop}')`);
    }
    const result = obj[prop];
    if (typeof result === "function") {
      return result.bind(obj);
    }
    return result;
  },
  evalUnaryExpression(ast, subs) {
    const result = {
      "-": (a) => -SafeEval.evalAst(a, subs),
      "!": (a) => !SafeEval.evalAst(a, subs),
      "~": (a) => ~SafeEval.evalAst(a, subs),
      // eslint-disable-next-line no-implicit-coercion -- API
      "+": (a) => +SafeEval.evalAst(a, subs),
      typeof: (a) => typeof SafeEval.evalAst(a, subs),
      // eslint-disable-next-line no-void, sonarjs/void-use -- feature
      void: (a) => void SafeEval.evalAst(a, subs)
    }[ast.operator](ast.argument);
    return result;
  },
  evalArrayExpression(ast, subs) {
    return ast.elements.map((el) => SafeEval.evalAst(el, subs));
  },
  evalCallExpression(ast, subs) {
    const args = ast.arguments.map((arg) => SafeEval.evalAst(arg, subs));
    const func = SafeEval.evalAst(ast.callee, subs);
    if (func === Function) {
      throw new Error("Function constructor is disabled");
    }
    return func(...args);
  },
  evalAssignmentExpression(ast, subs) {
    if (ast.left.type !== "Identifier") {
      throw SyntaxError("Invalid left-hand side in assignment");
    }
    const id = ast.left.name;
    const value2 = SafeEval.evalAst(ast.right, subs);
    subs[id] = value2;
    return subs[id];
  }
};
var SafeScript = class {
  /**
   * @param {string} expr Expression to evaluate
   */
  constructor(expr) {
    this.code = expr;
    this.ast = jsep(this.code);
  }
  /**
   * @param {object} context Object whose items will be added
   *   to evaluation
   * @returns {EvaluatedResult} Result of evaluated code
   */
  runInNewContext(context) {
    const keyMap = Object.assign(/* @__PURE__ */ Object.create(null), context);
    return SafeEval.evalAst(this.ast, keyMap);
  }
};
function push(arr, item) {
  arr = arr.slice();
  arr.push(item);
  return arr;
}
function unshift(item, arr) {
  arr = arr.slice();
  arr.unshift(item);
  return arr;
}
var NewError = class extends Error {
  /**
   * @param {AnyResult} value The evaluated scalar value
   */
  constructor(value2) {
    super('JSONPath should not be called with "new" (it prevents return of (unwrapped) scalar values)');
    this.avoidNew = true;
    this.value = value2;
    this.name = "NewError";
  }
};
function JSONPath(opts, expr, obj, callback, otherTypeCallback) {
  if (!(this instanceof JSONPath)) {
    try {
      return new JSONPath(opts, expr, obj, callback, otherTypeCallback);
    } catch (e) {
      if (!e.avoidNew) {
        throw e;
      }
      return e.value;
    }
  }
  if (typeof opts === "string") {
    otherTypeCallback = callback;
    callback = obj;
    obj = expr;
    expr = opts;
    opts = null;
  }
  const optObj = opts && typeof opts === "object";
  opts = opts || {};
  this.json = opts.json || obj;
  this.path = opts.path || expr;
  this.resultType = opts.resultType || "value";
  this.flatten = opts.flatten || false;
  this.wrap = Object.hasOwn(opts, "wrap") ? opts.wrap : true;
  this.sandbox = opts.sandbox || {};
  this.eval = opts.eval === void 0 ? "safe" : opts.eval;
  this.ignoreEvalErrors = typeof opts.ignoreEvalErrors === "undefined" ? false : opts.ignoreEvalErrors;
  this.parent = opts.parent || null;
  this.parentProperty = opts.parentProperty || null;
  this.callback = opts.callback || callback || null;
  this.otherTypeCallback = opts.otherTypeCallback || otherTypeCallback || function() {
    throw new TypeError("You must supply an otherTypeCallback callback option with the @other() operator.");
  };
  if (opts.autostart !== false) {
    const args = {
      path: optObj ? opts.path : expr
    };
    if (!optObj) {
      args.json = obj;
    } else if ("json" in opts) {
      args.json = opts.json;
    }
    const ret = this.evaluate(args);
    if (!ret || typeof ret !== "object") {
      throw new NewError(ret);
    }
    return ret;
  }
}
JSONPath.prototype.evaluate = function(expr, json, callback, otherTypeCallback) {
  let currParent = this.parent, currParentProperty = this.parentProperty;
  let {
    flatten,
    wrap
  } = this;
  this.currResultType = this.resultType;
  this.currEval = this.eval;
  this.currSandbox = this.sandbox;
  callback = callback || this.callback;
  this.currOtherTypeCallback = otherTypeCallback || this.otherTypeCallback;
  json = json || this.json;
  expr = expr || this.path;
  if (expr && typeof expr === "object" && !Array.isArray(expr)) {
    if (!expr.path && expr.path !== "") {
      throw new TypeError('You must supply a "path" property when providing an object argument to JSONPath.evaluate().');
    }
    if (!Object.hasOwn(expr, "json")) {
      throw new TypeError('You must supply a "json" property when providing an object argument to JSONPath.evaluate().');
    }
    ({
      json
    } = expr);
    flatten = Object.hasOwn(expr, "flatten") ? expr.flatten : flatten;
    this.currResultType = Object.hasOwn(expr, "resultType") ? expr.resultType : this.currResultType;
    this.currSandbox = Object.hasOwn(expr, "sandbox") ? expr.sandbox : this.currSandbox;
    wrap = Object.hasOwn(expr, "wrap") ? expr.wrap : wrap;
    this.currEval = Object.hasOwn(expr, "eval") ? expr.eval : this.currEval;
    callback = Object.hasOwn(expr, "callback") ? expr.callback : callback;
    this.currOtherTypeCallback = Object.hasOwn(expr, "otherTypeCallback") ? expr.otherTypeCallback : this.currOtherTypeCallback;
    currParent = Object.hasOwn(expr, "parent") ? expr.parent : currParent;
    currParentProperty = Object.hasOwn(expr, "parentProperty") ? expr.parentProperty : currParentProperty;
    expr = expr.path;
  }
  currParent = currParent || null;
  currParentProperty = currParentProperty || null;
  if (Array.isArray(expr)) {
    expr = JSONPath.toPathString(expr);
  }
  if (!expr && expr !== "" || !json) {
    return void 0;
  }
  const exprList = JSONPath.toPathArray(expr);
  if (exprList[0] === "$" && exprList.length > 1) {
    exprList.shift();
  }
  this._hasParentSelector = null;
  const result = this._trace(exprList, json, ["$"], currParent, currParentProperty, callback).filter(function(ea) {
    return ea && !ea.isParentSelector;
  });
  if (!result.length) {
    return wrap ? [] : void 0;
  }
  if (!wrap && result.length === 1 && !result[0].hasArrExpr) {
    return this._getPreferredOutput(result[0]);
  }
  return result.reduce((rslt, ea) => {
    const valOrPath = this._getPreferredOutput(ea);
    if (flatten && Array.isArray(valOrPath)) {
      rslt = rslt.concat(valOrPath);
    } else {
      rslt.push(valOrPath);
    }
    return rslt;
  }, []);
};
JSONPath.prototype._getPreferredOutput = function(ea) {
  const resultType = this.currResultType;
  switch (resultType) {
    case "all": {
      const path2 = Array.isArray(ea.path) ? ea.path : JSONPath.toPathArray(ea.path);
      ea.pointer = JSONPath.toPointer(path2);
      ea.path = typeof ea.path === "string" ? ea.path : JSONPath.toPathString(ea.path);
      return ea;
    }
    case "value":
    case "parent":
    case "parentProperty":
      return ea[resultType];
    case "path":
      return JSONPath.toPathString(ea[resultType]);
    case "pointer":
      return JSONPath.toPointer(ea.path);
    default:
      throw new TypeError("Unknown result type");
  }
};
JSONPath.prototype._handleCallback = function(fullRetObj, callback, type) {
  if (callback) {
    const preferredOutput = this._getPreferredOutput(fullRetObj);
    fullRetObj.path = typeof fullRetObj.path === "string" ? fullRetObj.path : JSONPath.toPathString(fullRetObj.path);
    callback(preferredOutput, type, fullRetObj);
  }
};
JSONPath.prototype._trace = function(expr, val, path2, parent, parentPropName, callback, hasArrExpr, literalPriority) {
  let retObj;
  if (!expr.length) {
    retObj = {
      path: path2,
      value: val,
      parent,
      parentProperty: parentPropName,
      hasArrExpr
    };
    this._handleCallback(retObj, callback, "value");
    return retObj;
  }
  const loc = expr[0], x = expr.slice(1);
  const ret = [];
  function addRet(elems) {
    if (Array.isArray(elems)) {
      elems.forEach((t) => {
        ret.push(t);
      });
    } else {
      ret.push(elems);
    }
  }
  if ((typeof loc !== "string" || literalPriority) && val && Object.hasOwn(val, loc)) {
    addRet(this._trace(x, val[loc], push(path2, loc), val, loc, callback, hasArrExpr));
  } else if (loc === "*") {
    this._walk(val, (m) => {
      addRet(this._trace(x, val[m], push(path2, m), val, m, callback, true, true));
    });
  } else if (loc === "..") {
    addRet(this._trace(x, val, path2, parent, parentPropName, callback, hasArrExpr));
    this._walk(val, (m) => {
      if (typeof val[m] === "object") {
        addRet(this._trace(expr.slice(), val[m], push(path2, m), val, m, callback, true));
      }
    });
  } else if (loc === "^") {
    this._hasParentSelector = true;
    return {
      path: path2.slice(0, -1),
      expr: x,
      isParentSelector: true
    };
  } else if (loc === "~") {
    retObj = {
      path: push(path2, loc),
      value: parentPropName,
      parent,
      parentProperty: null
    };
    this._handleCallback(retObj, callback, "property");
    return retObj;
  } else if (loc === "$") {
    addRet(this._trace(x, val, path2, null, null, callback, hasArrExpr));
  } else if (/^(-?\d*):(-?\d*):?(\d*)$/u.test(loc)) {
    addRet(this._slice(loc, x, val, path2, parent, parentPropName, callback));
  } else if (loc.indexOf("?(") === 0) {
    if (this.currEval === false) {
      throw new Error("Eval [?(expr)] prevented in JSONPath expression.");
    }
    const safeLoc = loc.replace(/^\?\((.*?)\)$/u, "$1");
    const nested = /@.?([^?]*)[['](\??\(.*?\))(?!.\)\])[\]']/gu.exec(safeLoc);
    if (nested) {
      this._walk(val, (m) => {
        const npath = [nested[2]];
        const nvalue = nested[1] ? val[m][nested[1]] : val[m];
        const filterResults = this._trace(npath, nvalue, path2, parent, parentPropName, callback, true);
        if (filterResults.length > 0) {
          addRet(this._trace(x, val[m], push(path2, m), val, m, callback, true));
        }
      });
    } else {
      this._walk(val, (m) => {
        if (this._eval(safeLoc, val[m], m, path2, parent, parentPropName)) {
          addRet(this._trace(x, val[m], push(path2, m), val, m, callback, true));
        }
      });
    }
  } else if (loc[0] === "(") {
    if (this.currEval === false) {
      throw new Error("Eval [(expr)] prevented in JSONPath expression.");
    }
    addRet(this._trace(unshift(this._eval(loc, val, path2.at(-1), path2.slice(0, -1), parent, parentPropName), x), val, path2, parent, parentPropName, callback, hasArrExpr));
  } else if (loc[0] === "@") {
    let addType = false;
    const valueType = loc.slice(1, -2);
    switch (valueType) {
      case "scalar":
        if (!val || !["object", "function"].includes(typeof val)) {
          addType = true;
        }
        break;
      case "boolean":
      case "string":
      case "undefined":
      case "function":
        if (typeof val === valueType) {
          addType = true;
        }
        break;
      case "integer":
        if (Number.isFinite(val) && !(val % 1)) {
          addType = true;
        }
        break;
      case "number":
        if (Number.isFinite(val)) {
          addType = true;
        }
        break;
      case "nonFinite":
        if (typeof val === "number" && !Number.isFinite(val)) {
          addType = true;
        }
        break;
      case "object":
        if (val && typeof val === valueType) {
          addType = true;
        }
        break;
      case "array":
        if (Array.isArray(val)) {
          addType = true;
        }
        break;
      case "other":
        addType = this.currOtherTypeCallback(val, path2, parent, parentPropName);
        break;
      case "null":
        if (val === null) {
          addType = true;
        }
        break;
      /* c8 ignore next 2 */
      default:
        throw new TypeError("Unknown value type " + valueType);
    }
    if (addType) {
      retObj = {
        path: path2,
        value: val,
        parent,
        parentProperty: parentPropName
      };
      this._handleCallback(retObj, callback, "value");
      return retObj;
    }
  } else if (loc[0] === "`" && val && Object.hasOwn(val, loc.slice(1))) {
    const locProp = loc.slice(1);
    addRet(this._trace(x, val[locProp], push(path2, locProp), val, locProp, callback, hasArrExpr, true));
  } else if (loc.includes(",")) {
    const parts = loc.split(",");
    for (const part of parts) {
      addRet(this._trace(unshift(part, x), val, path2, parent, parentPropName, callback, true));
    }
  } else if (!literalPriority && val && Object.hasOwn(val, loc)) {
    addRet(this._trace(x, val[loc], push(path2, loc), val, loc, callback, hasArrExpr, true));
  }
  if (this._hasParentSelector) {
    for (let t = 0; t < ret.length; t++) {
      const rett = ret[t];
      if (rett && rett.isParentSelector) {
        const tmp = this._trace(rett.expr, val, rett.path, parent, parentPropName, callback, hasArrExpr);
        if (Array.isArray(tmp)) {
          ret[t] = tmp[0];
          const tl = tmp.length;
          for (let tt = 1; tt < tl; tt++) {
            t++;
            ret.splice(t, 0, tmp[tt]);
          }
        } else {
          ret[t] = tmp;
        }
      }
    }
  }
  return ret;
};
JSONPath.prototype._walk = function(val, f) {
  if (Array.isArray(val)) {
    const n = val.length;
    for (let i = 0; i < n; i++) {
      f(i);
    }
  } else if (val && typeof val === "object") {
    Object.keys(val).forEach((m) => {
      f(m);
    });
  }
};
JSONPath.prototype._slice = function(loc, expr, val, path2, parent, parentPropName, callback) {
  if (!Array.isArray(val)) {
    return void 0;
  }
  const len = val.length, parts = loc.split(":"), step = parts[2] && Number.parseInt(parts[2]) || 1;
  let start = parts[0] && Number.parseInt(parts[0]) || 0, end = parts[1] && Number.parseInt(parts[1]) || len;
  start = start < 0 ? Math.max(0, start + len) : Math.min(len, start);
  end = end < 0 ? Math.max(0, end + len) : Math.min(len, end);
  const ret = [];
  for (let i = start; i < end; i += step) {
    const tmp = this._trace(unshift(i, expr), val, path2, parent, parentPropName, callback, true);
    tmp.forEach((t) => {
      ret.push(t);
    });
  }
  return ret;
};
JSONPath.prototype._eval = function(code, _v, _vname, path2, parent, parentPropName) {
  this.currSandbox._$_parentProperty = parentPropName;
  this.currSandbox._$_parent = parent;
  this.currSandbox._$_property = _vname;
  this.currSandbox._$_root = this.json;
  this.currSandbox._$_v = _v;
  const containsPath = code.includes("@path");
  if (containsPath) {
    this.currSandbox._$_path = JSONPath.toPathString(path2.concat([_vname]));
  }
  const scriptCacheKey = this.currEval + "Script:" + code;
  if (!JSONPath.cache[scriptCacheKey]) {
    let script = code.replaceAll("@parentProperty", "_$_parentProperty").replaceAll("@parent", "_$_parent").replaceAll("@property", "_$_property").replaceAll("@root", "_$_root").replaceAll(/@([.\s)[])/gu, "_$_v$1");
    if (containsPath) {
      script = script.replaceAll("@path", "_$_path");
    }
    if (this.currEval === "safe" || this.currEval === true || this.currEval === void 0) {
      JSONPath.cache[scriptCacheKey] = new this.safeVm.Script(script);
    } else if (this.currEval === "native") {
      JSONPath.cache[scriptCacheKey] = new this.vm.Script(script);
    } else if (typeof this.currEval === "function" && this.currEval.prototype && Object.hasOwn(this.currEval.prototype, "runInNewContext")) {
      const CurrEval = this.currEval;
      JSONPath.cache[scriptCacheKey] = new CurrEval(script);
    } else if (typeof this.currEval === "function") {
      JSONPath.cache[scriptCacheKey] = {
        runInNewContext: (context) => this.currEval(script, context)
      };
    } else {
      throw new TypeError(`Unknown "eval" property "${this.currEval}"`);
    }
  }
  try {
    return JSONPath.cache[scriptCacheKey].runInNewContext(this.currSandbox);
  } catch (e) {
    if (this.ignoreEvalErrors) {
      return false;
    }
    throw new Error("jsonPath: " + e.message + ": " + code);
  }
};
JSONPath.cache = {};
JSONPath.toPathString = function(pathArr) {
  const x = pathArr, n = x.length;
  let p = "$";
  for (let i = 1; i < n; i++) {
    if (!/^(~|\^|@.*?\(\))$/u.test(x[i])) {
      p += /^[0-9*]+$/u.test(x[i]) ? "[" + x[i] + "]" : "['" + x[i] + "']";
    }
  }
  return p;
};
JSONPath.toPointer = function(pointer) {
  const x = pointer, n = x.length;
  let p = "";
  for (let i = 1; i < n; i++) {
    if (!/^(~|\^|@.*?\(\))$/u.test(x[i])) {
      p += "/" + x[i].toString().replaceAll("~", "~0").replaceAll("/", "~1");
    }
  }
  return p;
};
JSONPath.toPathArray = function(expr) {
  const {
    cache: cache3
  } = JSONPath;
  if (cache3[expr]) {
    return cache3[expr].concat();
  }
  const subx = [];
  const normalized = expr.replaceAll(/@(?:null|boolean|number|string|integer|undefined|nonFinite|scalar|array|object|function|other)\(\)/gu, ";$&;").replaceAll(/[['](\??\(.*?\))[\]'](?!.\])/gu, function($0, $1) {
    return "[#" + (subx.push($1) - 1) + "]";
  }).replaceAll(/\[['"]([^'\]]*)['"]\]/gu, function($0, prop) {
    return "['" + prop.replaceAll(".", "%@%").replaceAll("~", "%%@@%%") + "']";
  }).replaceAll("~", ";~;").replaceAll(/['"]?\.['"]?(?![^[]*\])|\[['"]?/gu, ";").replaceAll("%@%", ".").replaceAll("%%@@%%", "~").replaceAll(/(?:;)?(\^+)(?:;)?/gu, function($0, ups) {
    return ";" + ups.split("").join(";") + ";";
  }).replaceAll(/;;;|;;/gu, ";..;").replaceAll(/;$|'?\]|'$/gu, "");
  const exprList = normalized.split(";").map(function(exp) {
    const match = exp.match(/#(\d+)/u);
    return !match || !match[1] ? exp : subx[match[1]];
  });
  cache3[expr] = exprList;
  return cache3[expr].concat();
};
JSONPath.prototype.safeVm = {
  Script: SafeScript
};
JSONPath.prototype.vm = vm;

// node_modules/@miragari/async-exec/dist/util.js
var isPlainObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function clone(v) {
  return v === void 0 ? v : JSON.parse(JSON.stringify(v));
}
function fillMissing(target, source) {
  for (const [k, sv] of Object.entries(source)) {
    const tv = target[k];
    if (tv === void 0) {
      target[k] = clone(sv);
    } else if (isPlainObject(tv) && isPlainObject(sv)) {
      fillMissing(tv, sv);
    }
  }
}
function uuidv7(now = Date.now()) {
  const b = new Uint8Array(16);
  globalThis.crypto.getRandomValues(b);
  const ts = BigInt(now);
  for (let i = 0; i < 6; i++)
    b[i] = Number(ts >> BigInt(8 * (5 - i)) & 0xffn);
  b[6] = b[6] & 15 | 112;
  b[8] = b[8] & 63 | 128;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function extract(obj, path2) {
  if (obj === null || typeof obj !== "object")
    return void 0;
  const res = JSONPath({ path: path2, json: obj, wrap: true, eval: false });
  return Array.isArray(res) ? res[0] : void 0;
}
function truncate(s, max) {
  return s.length <= max ? s : `${s.slice(0, max)}\u2026[truncated ${s.length - max} chars]`;
}
function redact(s, secrets) {
  let out = s;
  for (const sec of secrets)
    if (sec.length >= 4)
      out = out.split(sec).join("***");
  return out;
}
var sleep = (ms, signal) => new Promise((resolve2) => {
  if (signal?.aborted)
    return resolve2();
  const t = setTimeout(done, ms);
  function done() {
    clearTimeout(t);
    signal?.removeEventListener("abort", done);
    resolve2();
  }
  signal?.addEventListener("abort", done, { once: true });
});
function redactDeep(value2, secrets) {
  const list2 = [...secrets].filter((s) => s.length >= 4);
  if (!list2.length || value2 === void 0)
    return value2;
  return JSON.parse(redact(JSON.stringify(value2), list2.map((s) => JSON.stringify(s).slice(1, -1))));
}
function introducesProps(node) {
  if ("$ref" in node || "patternProperties" in node || "dependentSchemas" in node)
    return true;
  for (const k of ["allOf", "anyOf", "oneOf"]) {
    const list2 = node[k];
    if (!Array.isArray(list2))
      continue;
    for (const e of list2) {
      if (!isPlainObject(e))
        continue;
      if ("properties" in e || "$ref" in e || "patternProperties" in e || "additionalProperties" in e)
        return true;
      if (k !== "allOf")
        return true;
      if ("allOf" in e || "anyOf" in e || "oneOf" in e)
        return true;
    }
  }
  return false;
}
function hashString(str2) {
  const cyrb53 = (seed) => {
    let h1 = 3735928559 ^ seed;
    let h2 = 1103547991 ^ seed;
    for (let i = 0; i < str2.length; i++) {
      const ch = str2.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ h1 >>> 16, 2246822507) ^ Math.imul(h2 ^ h2 >>> 13, 3266489909);
    h2 = Math.imul(h2 ^ h2 >>> 16, 2246822507) ^ Math.imul(h1 ^ h1 >>> 13, 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, "0");
  };
  return cyrb53(0) + cyrb53(2654435769);
}

// node_modules/@miragari/async-exec/dist/driver.js
var taskError = (code, message, acceptedByUpstream, extra = {}) => ({ code, message, retryable: false, acceptedByUpstream, nextAction: defaultNextAction(code), ...extra });
function classifySubmitStatus(reply, ctx, retryAfterMs, label2 = "HTTP") {
  const s = reply.status;
  const detail = `${label2} ${s}: ${ctx.redact(truncate(reply.text, 8192)).slice(0, 300)}`;
  const pol = ctx.policy;
  if (s === 429)
    return { kind: "rejected", retry: true, retryAfterMs, reply, error: taskError("RATE_LIMIT", detail, false, { httpStatus: s }) };
  if (s === 401 || s === 403)
    return { kind: "rejected", retry: false, reply, error: taskError("AUTH", detail, false, { httpStatus: s }) };
  if (s >= 400 && s < 500)
    return { kind: "rejected", retry: false, reply, error: taskError("UPSTREAM_REJECTED", detail, false, { httpStatus: s }) };
  if (pol.idempotent || pol.rejectOn5xx) {
    return { kind: "rejected", retry: true, reply, error: taskError("UPSTREAM_ERROR", detail, pol.rejectOn5xx ? false : "unknown", { httpStatus: s }) };
  }
  return {
    kind: "ambiguous",
    reply,
    error: taskError("OUTCOME_UNKNOWN", `Upstream returned ${detail}; it may have accepted the request. Not resent.`, "unknown", { httpStatus: s })
  };
}
function classifyPollStatus(reply, ctx, retryAfterMs, label2 = "Poll got HTTP") {
  const s = reply.status;
  if (s === 429 || s >= 500) {
    return { kind: "transient", retryAfterMs, reply, error: taskError(s === 429 ? "RATE_LIMIT" : "UPSTREAM_ERROR", `${label2} ${s}`, true, { httpStatus: s }) };
  }
  return {
    kind: "fatal",
    reply,
    error: taskError(s === 401 || s === 403 ? "AUTH" : "UPSTREAM_REJECTED", `${label2} ${s}: ${ctx.redact(truncate(reply.text, 8192)).slice(0, 300)}`, true, { httpStatus: s })
  };
}
var DEFAULT_POLL_TIMING = { intervalMs: 2e3, backoff: 1.5, maxIntervalMs: 15e3 };

// node_modules/@miragari/async-exec/dist/template.js
var OMIT = Symbol("omit");
async function resolveRef(ref, ctx) {
  if (ref.kind === "config") {
    const v = await ctx.config?.(ref.name);
    if (v === void 0) {
      if (ref.optional)
        return OMIT;
      throw new TemplateError(`Missing value for {{config.${ref.name}}} (not provided and no default)`);
    }
    return v;
  }
  if (ref.kind === "secret") {
    try {
      return await ctx.secret(ref.name);
    } catch (e) {
      if (ref.optional && e instanceof SecretNotFoundError)
        return OMIT;
      throw e;
    }
  }
  if (!(ref.root in ctx.vars)) {
    throw new TemplateError(`Unknown template variable "${ref.root}" in {{${refToString(ref)}}} (not available in this request)`);
  }
  let cur = ctx.vars[ref.root];
  for (const seg of ref.path) {
    if (cur === null || typeof cur !== "object") {
      cur = void 0;
      break;
    }
    cur = cur[seg];
  }
  if (cur === void 0) {
    if (ref.optional)
      return OMIT;
    throw new TemplateError(`Missing value for {{${refToString(ref)}}}`);
  }
  return cur;
}
async function renderInner(tpl, ctx) {
  if (typeof tpl === "string") {
    const segs = parseTemplateString(tpl);
    const only = exactTag(segs);
    if (only)
      return resolveRef(only.ref, ctx);
    let out = "";
    for (const seg of segs) {
      if (seg.type === "text") {
        out += seg.text;
        continue;
      }
      const v = await resolveRef(seg.ref, ctx);
      const s = v === OMIT ? "" : typeof v === "string" ? v : typeof v === "number" || typeof v === "boolean" ? String(v) : JSON.stringify(v);
      out += ctx.encode && seg.ref.kind !== "config" ? encodeURIComponent(s) : s;
    }
    return out;
  }
  if (Array.isArray(tpl)) {
    const out = [];
    for (const item of tpl) {
      const r = await renderInner(item, ctx);
      if (r !== OMIT)
        out.push(r);
    }
    return out;
  }
  if (isPlainObject(tpl)) {
    const out = {};
    for (const [k, v] of Object.entries(tpl)) {
      const r = await renderInner(v, ctx);
      if (r !== OMIT)
        out[k] = r;
    }
    return out;
  }
  return tpl;
}
async function render(tpl, ctx) {
  const r = await renderInner(tpl, ctx);
  return r === OMIT ? void 0 : r;
}

// node_modules/@miragari/async-exec/dist/http.js
async function buildRequest(def, ctx, extraHeaders = {}) {
  const urlRaw = await render(def.url, { ...ctx, encode: true });
  if (typeof urlRaw !== "string")
    throw new TemplateError("url did not render to a string");
  let url;
  try {
    url = new URL(urlRaw);
  } catch {
    throw new TemplateError(`url is not a valid absolute URL: ${urlRaw}`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:")
    throw new TemplateError(`unsupported protocol ${url.protocol}`);
  if (def.query) {
    const q = await render(def.query, { ...ctx, encode: false });
    for (const [k, v] of Object.entries(q ?? {})) {
      if (v === void 0 || v === null)
        continue;
      if (Array.isArray(v))
        v.forEach((x) => url.searchParams.append(k, String(x)));
      else
        url.searchParams.append(k, typeof v === "object" ? JSON.stringify(v) : String(v));
    }
  }
  const headers = {};
  if (def.headers) {
    const h = await render(def.headers, { ...ctx, encode: false });
    for (const [k, v] of Object.entries(h ?? {}))
      if (v !== void 0 && v !== null)
        headers[k] = String(v);
  }
  Object.assign(headers, extraHeaders);
  let body;
  if (def.body !== void 0 && def.method !== "GET") {
    const b = await render(def.body, { ...ctx, encode: false });
    if (b !== void 0) {
      if (typeof b === "string")
        body = b;
      else {
        body = JSON.stringify(b);
        if (!Object.keys(headers).some((k) => k.toLowerCase() === "content-type"))
          headers["Content-Type"] = "application/json";
      }
    }
  }
  return { method: def.method, url: url.toString(), headers, body };
}
async function send(req, fetchImpl, signal) {
  const res = await fetchImpl(req.url, { method: req.method, headers: req.headers, body: req.body, signal });
  const text = await res.text();
  let json;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
    }
  }
  return { status: res.status, headers: res.headers, text, json };
}
function classifyFetchError(err) {
  const e = err;
  const code = e?.cause?.code ?? e?.code;
  if (e?.cause?.message === "bad port")
    return "config";
  if (code === "ECONNREFUSED" || code === "ENOTFOUND" || code === "EAI_AGAIN")
    return "pre-send";
  if (code === "ERR_INVALID_URL" || code === "ERR_INVALID_ARG_VALUE")
    return "config";
  return "ambiguous";
}
function parseRetryAfter(h, now) {
  const v = h.get("retry-after");
  if (!v)
    return void 0;
  const secs = Number(v);
  if (Number.isFinite(secs))
    return Math.max(0, secs * 1e3);
  const t = Date.parse(v);
  return Number.isFinite(t) ? Math.max(0, t - now) : void 0;
}
var debugSnapshot = (r, redactFn) => ({
  status: r.status,
  body: redactFn(truncate(r.text, 8192))
});

// node_modules/@miragari/async-exec/dist/drivers/http.js
var METHODS = /* @__PURE__ */ new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);
var toReply = (r) => ({ status: r.status, text: r.text, json: r.json });
function httpDriver(opts = {}) {
  const fetchImpl = async (hctx) => opts.resolveFetch ? await opts.resolveFetch(hctx) : opts.fetch ?? globalThis.fetch;
  const makeHttpCtx = (phase, ctx) => ({
    phase,
    taskId: ctx.taskId,
    capabilityId: ctx.capabilityId,
    ...ctx.scenario !== void 0 ? { scenario: ctx.scenario } : {},
    ...ctx.scope !== void 0 ? { scope: ctx.scope } : {},
    driver: "http",
    signal: ctx.signal,
    redact: ctx.redact
  });
  const applyTransformReq = async (req, hctx) => {
    if (!opts.transformRequest)
      return { ok: true, req };
    try {
      const next = await opts.transformRequest(req, hctx);
      return { ok: true, req: next };
    } catch (err) {
      const msg = err?.message ?? String(err);
      return { ok: false, message: hctx.redact(`transformRequest failed: ${msg}`) };
    }
  };
  const applyTransformRes = async (res, hctx) => {
    if (!opts.transformResponse)
      return { ok: true, res };
    try {
      const next = await opts.transformResponse(res, hctx);
      return { ok: true, res: next };
    } catch (err) {
      const msg = err?.message ?? String(err);
      return { ok: false, message: hctx.redact(`transformResponse failed: ${msg}`) };
    }
  };
  const checkUrl = async (rawUrl, ctx) => {
    if (!opts.validateUrl)
      return void 0;
    try {
      const parsed = new URL(rawUrl);
      await opts.validateUrl(parsed, ctx);
      return void 0;
    } catch (err) {
      const msg = err?.message ?? String(err);
      return ctx.redact(`URL blocked by validateUrl: ${msg}`);
    }
  };
  const checkReq = (name, r, p) => {
    if (!isPlainObject(r))
      return void p.push(`${name} is required`);
    if (!METHODS.has(String(r.method)))
      p.push(`${name}.method must be one of ${[...METHODS].join("/")}`);
    if (typeof r.url !== "string" || !r.url)
      p.push(`${name}.url must be a non-empty string`);
  };
  const fetchFailure = (err, ctx) => {
    const kind = classifyFetchError(err);
    const e = err;
    const msg = ctx.redact(`${e?.message ?? String(err)}${e?.cause?.code ? ` (${e.cause.code})` : ""}`);
    if (kind === "config")
      return { kind: "fatal", error: taskError("CONFIG", msg, false) };
    if (kind === "pre-send")
      return { kind: "rejected", retry: true, error: taskError("NETWORK", `Could not reach upstream: ${msg}`, false) };
    return { kind: "ambiguous", error: taskError("OUTCOME_UNKNOWN", `No definitive response from upstream (${msg}); the request may have been accepted. Not resent.`, "unknown") };
  };
  return {
    name: "http",
    validate(exec, { label: label2, mode }) {
      const p = [];
      for (const k of Object.keys(exec))
        if (!["driver", "submit", "poll", "cancel"].includes(k))
          p.push(`${label2}: unknown key "${k}" (http driver supports submit, poll, cancel)`);
      checkReq(`${label2}.submit`, exec.submit, p);
      if (mode === "poll")
        checkReq(`${label2}.poll`, exec.poll, p);
      if (exec.cancel !== void 0)
        checkReq(`${label2}.cancel`, exec.cancel, p);
      for (const phase of ["submit", "poll", "cancel"]) {
        const r = exec[phase];
        if (isPlainObject(r) && typeof r.url === "string" && r.url && !r.url.startsWith("{{") && !/^https?:\/\//i.test(r.url)) {
          p.push(`${label2}.${phase}.url must start with http:// or https:// (or be a single {{\u2026}} reference), got "${r.url}"`);
        }
      }
      return p;
    },
    templates(exec, label2) {
      const out = [];
      for (const phase of ["submit", "poll", "cancel"]) {
        const r = exec[phase];
        if (!isPlainObject(r))
          continue;
        out.push({ where: `${label2}.${phase}.url`, value: r.url, phase, url: true });
        out.push({ where: `${label2}.${phase}.headers`, value: r.headers, phase });
        out.push({ where: `${label2}.${phase}.query`, value: r.query, phase });
        out.push({ where: `${label2}.${phase}.body`, value: r.body, phase });
      }
      return out;
    },
    supportsCancel: (exec) => isPlainObject(exec.cancel),
    pollTiming(exec) {
      const p = exec.poll ?? {};
      return { intervalMs: p.intervalMs, backoff: p.backoff, maxIntervalMs: p.maxIntervalMs };
    },
    async submit(exec, ctx) {
      const pol = ctx.policy;
      const extra = pol.idempotencyKeyHeader ? { [pol.idempotencyKeyHeader]: ctx.taskId } : {};
      const hctx = makeHttpCtx("submit", ctx);
      const rawReq = await buildRequest(exec.submit, ctx.template, extra);
      const tr = await applyTransformReq(rawReq, hctx);
      if (!tr.ok)
        return { kind: "fatal", error: taskError("CONFIG", tr.message, false) };
      const req = tr.req;
      const blocked = await checkUrl(req.url, ctx);
      if (blocked)
        return { kind: "fatal", error: taskError("CONFIG", blocked, false) };
      let res;
      try {
        const f = await fetchImpl(hctx);
        res = await send(req, f, AbortSignal.any([ctx.signal, AbortSignal.timeout(ctx.timeoutMs)]));
      } catch (err) {
        if (ctx.signal.aborted)
          return { kind: "aborted" };
        return fetchFailure(err, ctx);
      }
      const tres = await applyTransformRes(res, hctx);
      if (!tres.ok)
        return { kind: "ambiguous", error: taskError("OUTCOME_UNKNOWN", tres.message, "unknown") };
      res = tres.res;
      if (res.status >= 200 && res.status < 300)
        return { kind: "accepted", reply: toReply(res) };
      return classifySubmitStatus({ ...toReply(res), status: res.status }, ctx, parseRetryAfter(res.headers, ctx.now()));
    },
    async poll(exec, ctx) {
      const hctx = makeHttpCtx("poll", ctx);
      const rawReq = await buildRequest(exec.poll, ctx.template);
      const tr = await applyTransformReq(rawReq, hctx);
      if (!tr.ok)
        return { kind: "fatal", error: taskError("CONFIG", tr.message, true) };
      const req = tr.req;
      const blocked = await checkUrl(req.url, ctx);
      if (blocked)
        return { kind: "fatal", error: taskError("CONFIG", blocked, true) };
      let res;
      try {
        const f = await fetchImpl(hctx);
        res = await send(req, f, AbortSignal.any([ctx.signal, AbortSignal.timeout(ctx.timeoutMs)]));
      } catch (err) {
        if (ctx.signal.aborted)
          return { kind: "aborted" };
        return { kind: "transient", error: taskError("NETWORK", `Poll request failed: ${ctx.redact(err.message)}`, true) };
      }
      if (ctx.signal.aborted)
        return { kind: "aborted" };
      const tres = await applyTransformRes(res, hctx);
      if (!tres.ok)
        return { kind: "transient", error: taskError("UPSTREAM_ERROR", tres.message, true) };
      res = tres.res;
      if (res.status >= 200 && res.status < 300)
        return { kind: "reply", reply: toReply(res) };
      return classifyPollStatus({ ...toReply(res), status: res.status }, ctx, parseRetryAfter(res.headers, ctx.now()));
    },
    async cancel(exec, ctx) {
      const hctx = makeHttpCtx("cancel", ctx);
      const rawReq = await buildRequest(exec.cancel, ctx.template);
      const tr = await applyTransformReq(rawReq, hctx);
      if (!tr.ok)
        throw new Error(tr.message);
      const req = tr.req;
      const blocked = await checkUrl(req.url, ctx);
      if (blocked)
        throw new Error(blocked);
      const f = await fetchImpl(hctx);
      let res = await send(req, f, AbortSignal.timeout(ctx.timeoutMs));
      const tres = await applyTransformRes(res, hctx);
      if (!tres.ok)
        throw new Error(tres.message);
      res = tres.res;
      return res.status >= 200 && res.status < 300;
    }
  };
}

// node_modules/@miragari/async-exec/dist/drivers/index.js
function builtinDrivers(opts = {}) {
  return [
    httpDriver({
      fetch: opts.fetch,
      resolveFetch: opts.resolveFetch,
      validateUrl: opts.validateUrl,
      transformRequest: opts.transformRequest,
      transformResponse: opts.transformResponse
    })
  ];
}
var builtinRegistry = (opts = {}) => new Map(builtinDrivers(opts).map((d) => [d.name, d]));

// node_modules/@miragari/async-exec/dist/execution.js
var execKey = (def) => def.execution ? "execution" : "http";
function execOf(def) {
  if (def.execution)
    return { ...def.execution, driver: def.execution.driver ?? "http" };
  if (def.http)
    return { ...def.http, driver: "http" };
  throw new CapabilityError(`Capability "${def.id}" has no "execution" (or its shorthand "http")`);
}

// node_modules/@miragari/async-exec/dist/scenario.js
var SCENARIO_NAME = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;
function parseAddress(address) {
  const i = address.indexOf("#");
  return i < 0 ? { id: address } : { id: address.slice(0, i), scenario: address.slice(i + 1) };
}
var addressOf = (id, scenario) => scenario ? `${id}#${scenario}` : id;
function project(def, scenario) {
  if (!def.scenarios)
    return { schema: def.input, fixed: {}, checks: [] };
  const sc = scenario ? def.scenarios[scenario] : void 0;
  if (!sc)
    throw new CapabilityNotFoundError(`${def.id}#${scenario ?? ""}`);
  const baseProps = isPlainObject(def.input.properties) ? def.input.properties : {};
  const props = { ...baseProps };
  for (const k of sc.omit ?? [])
    delete props[k];
  for (const [k, v] of Object.entries(sc.input?.properties ?? {}))
    props[k] = v;
  const schema = { ...clone(def.input), properties: clone(props) };
  const required = sc.input?.required ?? (Array.isArray(def.input.required) ? def.input.required.filter((k) => k in props) : []);
  if (required.length)
    schema.required = [...required];
  else
    delete schema.required;
  return { schema, fixed: clone(sc.fixed ?? {}), checks: clone(sc.checks ?? []) };
}
var scenarioNames = (def) => def.scenarios ? Object.keys(def.scenarios) : [void 0];
function fieldHomes(def, field2) {
  const out = { input: [], fixed: [] };
  for (const name of Object.keys(def.scenarios ?? {})) {
    const p = project(def, name);
    const props = isPlainObject(p.schema.properties) ? p.schema.properties : {};
    if (field2 in props)
      out.input.push(name);
    if (field2 in p.fixed)
      out.fixed.push(name);
  }
  return out;
}
var WXH = /^(\d+)x(\d+)$/;
function runChecks(checks, input) {
  const issues = [];
  for (const c of checks) {
    if (c.kind === "count") {
      const arr = Array.isArray(input[c.field]) ? input[c.field] : [];
      const where = Object.entries(c.where ?? {});
      const n = arr.filter((it) => it !== null && typeof it === "object" && where.every(([k, want]) => {
        const got = it[k];
        return Array.isArray(want) ? want.includes(got) : got === want;
      })).length;
      if (c.min !== void 0 && n < c.min || c.max !== void 0 && n > c.max) {
        const what = c.label ?? (where.length ? `items matching ${JSON.stringify(c.where)}` : "items");
        const want = c.min === c.max ? `exactly ${c.min}` : c.max === void 0 ? `at least ${c.min}` : c.min === void 0 || c.min === 0 ? `at most ${c.max}` : `${c.min}\u2013${c.max}`;
        issues.push(`${c.field} has ${n} ${what}; expected ${want}`);
      }
      continue;
    }
    if (c.kind === "pixelArea") {
      const v = input[c.field];
      const m = typeof v === "string" ? WXH.exec(v) : null;
      if (!m)
        continue;
      const w = Number(m[1]);
      const h = Number(m[2]);
      const area = w * h;
      if (c.min !== void 0 && area < c.min || c.max !== void 0 && area > c.max) {
        issues.push(`${c.field} ${v} has ${area} pixels; the allowed total is ${c.min ?? 0}\u2013${c.max ?? "\u221E"} pixels`);
      }
      if (c.ratio && (h === 0 || w / h < c.ratio[0] || w / h > c.ratio[1])) {
        issues.push(`${c.field} ${v} has aspect ratio ${h === 0 ? "\u221E" : (w / h).toFixed(3)}; the allowed width/height ratio is ${c.ratio[0]}\u2013${c.ratio[1]}`);
      }
    }
  }
  return issues;
}
function closest(name, candidates2) {
  let best;
  for (const c of candidates2) {
    const a = name.toLowerCase();
    const b = c.toLowerCase();
    const d = a.length >= 3 && b.length >= 3 && (b.startsWith(a) || a.startsWith(b)) ? 1 : lev(a, b);
    if (d <= 2 && (!best || d < best[1]))
      best = [c, d];
  }
  return best?.[0];
}
function lev(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++)
    dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}
function explainUnknownField(def, scenario, field2, own) {
  const here = scenario ? ` in scenario "${scenario}"` : "";
  const list2 = `Fields available${scenario ? " here" : ""}: ${own.join(", ") || "(none)"}`;
  if (def.scenarios) {
    const homes = fieldHomes(def, field2);
    const others = homes.input.filter((n) => n !== scenario);
    if (others.length) {
      return `unknown field "${field2}"${here}: it is available in scenario ${others.map((n) => `"${n}"`).join(", ")} (use "${addressOf(def.id, others[0])}"). ${list2}`;
    }
    const setBy = homes.fixed.filter((n) => n !== scenario);
    if (setBy.length) {
      return `field "${field2}" cannot be set${here}: scenario "${setBy[0]}" sets it automatically (use "${addressOf(def.id, setBy[0])}"). ${list2}`;
    }
  }
  const sug = closest(field2, own);
  return `unknown field "${field2}"${here}${sug ? ` \u2014 did you mean "${sug}"?` : ""}. ${list2}`;
}

// node_modules/@miragari/async-exec/dist/analyze.js
var PATH_RE = /^\$(?:\.[A-Za-z0-9_-]+|\[\d+\]|\['[^']*'\]|\["[^"]*"\])*$/;
function checkExtractPath(path2, where, errors) {
  if (typeof path2 !== "string" || !PATH_RE.test(path2)) {
    errors.push(`${where}: "${String(path2)}" is not a supported path. Use "$", ".key", "['key']" and "[0]" only (no wildcards, filters, recursion, slices or unions)`);
  }
}
var isObjectNode = (n) => n.type === "object" || Array.isArray(n.type) && n.type.includes("object") || isPlainObject(n.properties);
var isArrayNode = (n) => n.type === "array" || Array.isArray(n.type) && n.type.includes("array") || n.items !== void 0;
function lookupInput(schema, path2) {
  let node = schema;
  let guaranteed = true;
  for (let i = 0; i < path2.length; i++) {
    const seg = path2[i];
    if (introducesProps(node))
      return { status: "dynamic" };
    if (isObjectNode(node)) {
      const props = isPlainObject(node.properties) ? node.properties : {};
      if (seg in props && isPlainObject(props[seg])) {
        const child = props[seg];
        const required = Array.isArray(node.required) && node.required.includes(seg);
        if (!required && child.default === void 0)
          guaranteed = false;
        node = child;
        continue;
      }
      const ap = node.additionalProperties;
      if (ap === true || isPlainObject(ap))
        return { status: "dynamic" };
      return { status: "missing", at: ["input", ...path2.slice(0, i + 1)].join(".") };
    }
    if (isArrayNode(node) && /^\d+$/.test(seg)) {
      if (Array.isArray(node.prefixItems) || !isPlainObject(node.items))
        return { status: "dynamic" };
      guaranteed = false;
      node = node.items;
      continue;
    }
    if (node.type === void 0 && Object.keys(node).length === 0)
      return { status: "dynamic" };
    return { status: "missing", at: ["input", ...path2.slice(0, i + 1)].join(".") };
  }
  return { status: "ok", guaranteed };
}
function analyzeCapability(def, drivers = builtinRegistry()) {
  const errors = [];
  const warnings = [];
  const uses = [];
  const exec = execOf(def);
  const driver = drivers.get(exec.driver);
  for (const t of driver ? driver.templates(exec, execKey(def)) : []) {
    const local = [];
    collectRefs(t.value, t.where, local, errors);
    for (const u of local) {
      if (u.ref.kind === "var" && u.ref.root === "remoteId" && t.phase === "submit") {
        errors.push(`${u.where}: {{remoteId}} is only available in poll and cancel requests`);
      }
    }
    uses.push(...local);
  }
  const intentSupplied = /* @__PURE__ */ new Set();
  for (const table of Object.values(def.intentMap ?? {})) {
    for (const patch of Object.values(table ?? {}))
      for (const k of Object.keys(patch ?? {}))
        intentSupplied.add(k);
  }
  const views = scenarioNames(def).map((name) => {
    const pr = project(def, name);
    const props0 = isPlainObject(pr.schema.properties) ? pr.schema.properties : {};
    const fixedProps = Object.fromEntries(Object.entries(pr.fixed).map(([k, v]) => [k, { const: v }]));
    const req0 = Array.isArray(pr.schema.required) ? pr.schema.required : [];
    return {
      name,
      visible: Object.keys(props0),
      schema: { ...pr.schema, properties: { ...props0, ...fixedProps }, required: [...req0, ...Object.keys(pr.fixed)] }
    };
  });
  const allProps = /* @__PURE__ */ new Set();
  const propDefs = {};
  for (const v of views) {
    const all = v.schema.properties ?? {};
    for (const k of v.visible)
      allProps.add(k);
    for (const [k, d] of Object.entries(all))
      propDefs[k] ??= d;
  }
  let wholeInput = false;
  const usedTop = new Set(Object.keys(def.intentMap ?? {}));
  const inputRefs = /* @__PURE__ */ new Set();
  const secrets = /* @__PURE__ */ new Set();
  const configRefs = /* @__PURE__ */ new Set();
  const warned = /* @__PURE__ */ new Set();
  const declared = def.config ?? {};
  for (const u of uses) {
    if (u.ref.kind === "secret") {
      const name = u.ref.name;
      secrets.add(name);
      const sd = def.secrets?.[name];
      if (!sd) {
        errors.push(`${u.where}: ${tagText(u.ref)} is not declared; add it under "secrets" in the capability (secrets: { ${name}: { description: "\u2026" } })`);
      } else if (!u.ref.optional && sd.required === false) {
        const key = `secret.${name}`;
        if (!warned.has(key)) {
          warned.add(key);
          warnings.push(`{{secret.${name}}} (${u.where}) may be absent at runtime: it is declared optional. Use {{secret.${name}?}} or make it required`);
        }
      }
      continue;
    }
    if (u.ref.kind === "config") {
      const name = u.ref.name;
      configRefs.add(name);
      const decl = declared[name];
      if (!decl) {
        errors.push(`${u.where}: ${tagText(u.ref)} is not declared; add it under "config" in the capability (config: { ${name}: { default: \u2026 } })`);
      } else if (!u.ref.optional && decl.default === void 0 && decl.required === false) {
        const key = `config.${name}`;
        if (!warned.has(key)) {
          warned.add(key);
          warnings.push(`{{config.${name}}} (${u.where}) may be absent at runtime: it is optional and has no default. Use {{config.${name}?}} or give it a default`);
        }
      }
      continue;
    }
    if (u.ref.root !== "input")
      continue;
    inputRefs.add(refToString(u.ref));
    if (u.ref.path.length === 0) {
      wholeInput = true;
      continue;
    }
    usedTop.add(u.ref.path[0]);
    const results = views.map((v) => ({ v, r: lookupInput(v.schema, u.ref.kind === "var" ? u.ref.path : []) }));
    const missing = results.filter((x) => x.r.status === "missing");
    if (missing.length === results.length) {
      const at = missing[0].r.at;
      errors.push(`${u.where}: ${tagText(u.ref)} refers to "${at}", which is not declared in the input schema (undeclared fields are rejected, so it can never have a value)`);
      continue;
    }
    for (const { v, r } of results) {
      const tag = v.name ? ` [scenario "${v.name}"]` : "";
      if (r.status === "missing") {
        if (!u.ref.optional) {
          errors.push(`${u.where}: ${tagText(u.ref)} is not available in scenario "${v.name}" (that scenario has no such field); write {{${refToString(u.ref)}?}} so the key is omitted when absent`);
        }
      } else if (r.status === "ok" && !r.guaranteed && !u.ref.optional && !intentSupplied.has(u.ref.path[0])) {
        const key = `${refToString(u.ref)}${tag}`;
        if (!warned.has(key)) {
          warned.add(key);
          warnings.push(`{{${refToString(u.ref)}}} (${u.where})${tag} may be absent at runtime: it is optional and has no default. Use {{${refToString(u.ref)}?}}, mark it required, or give it a default`);
        }
      }
    }
  }
  const props = propDefs;
  for (const [field2, table] of Object.entries(def.intentMap ?? {})) {
    const prop = props[field2];
    if (!prop) {
      errors.push(`intentMap.${field2}: "${field2}" is not a declared input property`);
      continue;
    }
    if (!isPlainObject(table)) {
      errors.push(`intentMap.${field2} must be an object mapping value \u2192 patch`);
      continue;
    }
    for (const [value2, patch] of Object.entries(table)) {
      if (Array.isArray(prop.enum) && !prop.enum.some((e) => String(e) === value2)) {
        errors.push(`intentMap.${field2}.${value2}: "${value2}" is not one of the declared enum values of input.${field2}`);
      }
      if (!isPlainObject(patch)) {
        errors.push(`intentMap.${field2}.${value2} must be an object`);
        continue;
      }
      for (const k of Object.keys(patch)) {
        if (!(k in props))
          errors.push(`intentMap.${field2}.${value2}.${k}: "${k}" is not a declared input property`);
      }
    }
  }
  const c = def.completion;
  if (c.remoteId !== void 0)
    checkExtractPath(c.remoteId, "completion.remoteId", errors);
  if (c.status)
    checkExtractPath(c.status.path, "completion.status.path", errors);
  if (typeof c.result === "string")
    checkExtractPath(c.result, "completion.result", errors);
  else if (isPlainObject(c.result)) {
    for (const [k, v] of Object.entries(c.result)) {
      if (typeof v === "string")
        checkExtractPath(v, `completion.result.${k}`, errors);
      else if (!(isPlainObject(v) && "const" in v))
        errors.push(`completion.result.${k}: must be a path string or { const: \u2026 }`);
    }
  } else if (c.result !== void 0)
    errors.push("completion.result must be a path string or a { field: path | { const } } map");
  if (c.error !== void 0)
    checkExtractPath(c.error, "completion.error", errors);
  if (c.progress !== void 0)
    checkExtractPath(c.progress, "completion.progress", errors);
  for (const name of Object.keys(def.secrets ?? {})) {
    if (!secrets.has(name))
      warnings.push(`secrets.${name} is declared but never referenced by any request template`);
  }
  for (const name of Object.keys(declared)) {
    if (!configRefs.has(name))
      warnings.push(`config.${name} is declared but never referenced by any request template`);
  }
  if (!wholeInput) {
    for (const p of allProps) {
      if (!usedTop.has(p))
        warnings.push(`input.${p} is declared but never referenced by any request template or intentMap`);
    }
  }
  return {
    errors,
    report: { warnings, inputRefs: [...inputRefs].sort(), secrets: [...secrets].sort(), config: [...configRefs].sort(), scenarios: [], portable: true }
  };
}

// node_modules/@miragari/async-exec/dist/catalog.js
var NEXT_ACTIONS = ["fix_input", "retry", "wait", "ask_user", "abort"];
var ENFORCED_BY = ["sdk", "gateway", "upstream", "none"];
var DATE = /^\d{4}-\d{2}-\d{2}$/;
var TAG = /^[a-z0-9][a-z0-9._-]{0,39}$/;
function defaultNextAction(code) {
  switch (code) {
    case "VALIDATION":
    case "UPSTREAM_REJECTED":
      return "fix_input";
    case "RATE_LIMIT":
      return "wait";
    case "UPSTREAM_ERROR":
    case "NETWORK":
    case "TIMEOUT":
      return "retry";
    case "CONFIG":
    case "AUTH":
    case "OUTCOME_UNKNOWN":
    case "REMOTE_TASK_FAILED":
      return "ask_user";
    default:
      return "abort";
  }
}
function normalizeRules(def) {
  return (def.rules ?? []).map((r) => typeof r === "string" ? { text: r, enforcedBy: "none" } : { enforcedBy: "none", ...r });
}
var validDate = (d) => typeof d === "string" && DATE.test(d) && !Number.isNaN(Date.parse(`${d}T00:00:00Z`));
function checkCatalog(def, p) {
  if (def.schemaVersion !== void 0 && def.schemaVersion !== 1)
    p.push("schemaVersion must be 1");
  if (def.$schema !== void 0 && typeof def.$schema !== "string")
    p.push("$schema must be a string");
  if (def.status !== void 0 && !["stable", "experimental", "deprecated"].includes(def.status))
    p.push('status must be "stable", "experimental" or "deprecated"');
  if (def.tags !== void 0) {
    if (!Array.isArray(def.tags) || !def.tags.every((t) => typeof t === "string" && TAG.test(t)))
      p.push("tags must be an array of short lowercase strings (letters, digits, . _ -)");
    else if (new Set(def.tags).size !== def.tags.length)
      p.push("tags must not contain duplicates");
  }
  const scenarioKeys = Object.keys(def.scenarios ?? {});
  const fieldsOf = (names) => {
    const out = /* @__PURE__ */ new Set();
    try {
      const targets = def.scenarios ? names?.length ? names : scenarioKeys : [void 0];
      for (const sc of targets) {
        const pr = project(def, sc);
        for (const k of Object.keys(isPlainObject(pr.schema.properties) ? pr.schema.properties : {}))
          out.add(k);
        for (const k of Object.keys(pr.fixed))
          out.add(k);
      }
    } catch {
    }
    return out;
  };
  if (def.verified !== void 0) {
    const v = def.verified;
    if (!isPlainObject(v))
      p.push("verified must be an object { date, evidence?, notes? }");
    else {
      if (!validDate(v.date))
        p.push("verified.date must be a valid date YYYY-MM-DD");
      checkEvidenceList(v.evidence, "verified.evidence", p);
      if (v.notes !== void 0 && typeof v.notes !== "string")
        p.push("verified.notes must be a string");
    }
  }
  if (def.rules !== void 0) {
    if (!Array.isArray(def.rules))
      p.push("rules must be an array");
    else
      def.rules.forEach((raw, i) => {
        const at = `rules[${i}]`;
        if (typeof raw === "string") {
          if (!raw.trim())
            p.push(`${at} must not be empty`);
          return;
        }
        if (!isPlainObject(raw))
          return void p.push(`${at} must be a string or an object { text, \u2026 }`);
        const r = raw;
        if (typeof r.text !== "string" || !r.text.trim())
          p.push(`${at}.text is required (a one-sentence rule)`);
        const RULE_KEYS = ["text", "fields", "scenarios", "enforcedBy", "verified", "evidence"];
        for (const k of Object.keys(r))
          if (!RULE_KEYS.includes(k) && !k.startsWith("x-"))
            p.push(`${at}: unknown key "${k}"${closest(k, RULE_KEYS) ? ` \u2014 did you mean "${closest(k, RULE_KEYS)}"?` : ""}`);
        if (r.enforcedBy !== void 0 && !ENFORCED_BY.includes(r.enforcedBy))
          p.push(`${at}.enforcedBy must be one of ${ENFORCED_BY.join(", ")}`);
        if (r.verified !== void 0 && !validDate(r.verified))
          p.push(`${at}.verified must be a valid date YYYY-MM-DD`);
        checkEvidenceList(r.evidence, `${at}.evidence`, p);
        if (r.scenarios !== void 0) {
          if (!def.scenarios)
            p.push(`${at}.scenarios: this capability has no scenarios`);
          else if (!Array.isArray(r.scenarios) || !r.scenarios.length || !r.scenarios.every((s) => typeof s === "string"))
            p.push(`${at}.scenarios must be a non-empty array of scenario names`);
          else
            for (const s of r.scenarios)
              if (!(s in def.scenarios))
                p.push(`${at}.scenarios: "${s}" is not a scenario (available: ${scenarioKeys.join(", ")})`);
        }
        if (r.fields !== void 0) {
          if (!Array.isArray(r.fields) || !r.fields.length || !r.fields.every((f) => typeof f === "string"))
            p.push(`${at}.fields must be a non-empty array of field names`);
          else {
            const known = fieldsOf(Array.isArray(r.scenarios) ? r.scenarios : void 0);
            for (const f of r.fields)
              if (!known.has(f))
                p.push(`${at}.fields: "${f}" is not an input field${r.scenarios ? ` of scenario ${r.scenarios.join(", ")}` : " of any scenario"} (renamed or removed? rules must point at real fields)`);
          }
        }
      });
  }
  if (def.errors !== void 0) {
    if (!Array.isArray(def.errors))
      p.push("errors must be an array");
    else {
      const ids = /* @__PURE__ */ new Set();
      def.errors.forEach((raw, i) => {
        const at = `errors[${i}]`;
        if (!isPlainObject(raw))
          return void p.push(`${at} must be an object { match, hint, \u2026 }`);
        const r = raw;
        const ERR_KEYS = ["id", "match", "scenarios", "hint", "nextAction", "retryable"];
        for (const k of Object.keys(r))
          if (!ERR_KEYS.includes(k) && !k.startsWith("x-"))
            p.push(`${at}: unknown key "${k}"${closest(k, ERR_KEYS) ? ` \u2014 did you mean "${closest(k, ERR_KEYS)}"?` : ""}`);
        if (r.id !== void 0) {
          if (typeof r.id !== "string" || !r.id.trim())
            p.push(`${at}.id must be a non-empty string`);
          else if (ids.has(r.id))
            p.push(`${at}.id: duplicate id "${r.id}"`);
          else
            ids.add(r.id);
        }
        if (typeof r.hint !== "string" || !r.hint.trim())
          p.push(`${at}.hint is required (tell the caller what to do)`);
        if (r.nextAction !== void 0 && !NEXT_ACTIONS.includes(r.nextAction))
          p.push(`${at}.nextAction must be one of ${NEXT_ACTIONS.join(", ")}`);
        if (r.retryable !== void 0 && typeof r.retryable !== "boolean")
          p.push(`${at}.retryable must be boolean`);
        if (r.scenarios !== void 0) {
          if (!def.scenarios)
            p.push(`${at}.scenarios: this capability has no scenarios`);
          else if (!Array.isArray(r.scenarios) || !r.scenarios.length)
            p.push(`${at}.scenarios must be a non-empty array of scenario names`);
          else
            for (const s of r.scenarios)
              if (!(s in def.scenarios))
                p.push(`${at}.scenarios: "${s}" is not a scenario (available: ${scenarioKeys.join(", ")})`);
        }
        checkMatch(r.match, `${at}.match`, p);
      });
    }
  }
}
function checkEvidenceList(v, at, p) {
  if (v === void 0)
    return;
  if (!Array.isArray(v) || !v.every((e) => typeof e === "string" && e.trim()))
    p.push(`${at} must be an array of non-empty strings (repo-relative paths or http(s) links)`);
}
function checkMatch(m, at, p) {
  if (!isPlainObject(m))
    return void p.push(`${at} is required`);
  for (const k of Object.keys(m))
    if (!["status", "contains", "regex", "json"].includes(k))
      p.push(`${at}: unknown key "${k}" (supported: status, contains, regex, json)`);
  if (m.status === void 0 && m.contains === void 0 && m.regex === void 0 && m.json === void 0)
    p.push(`${at} needs at least one condition (status, contains, regex or json) \u2014 an empty match would catch every error`);
  if (m.status !== void 0) {
    const list2 = Array.isArray(m.status) ? m.status : [m.status];
    if (!list2.length || !list2.every((s) => Number.isInteger(s) && s >= 100 && s <= 599))
      p.push(`${at}.status must be an HTTP status code (100\u2013599) or a non-empty array of them`);
  }
  if (m.contains !== void 0 && (typeof m.contains !== "string" || !m.contains))
    p.push(`${at}.contains must be a non-empty string`);
  if (m.regex !== void 0) {
    if (typeof m.regex !== "string" || !m.regex)
      p.push(`${at}.regex must be a non-empty string`);
    else
      try {
        new RegExp(m.regex);
      } catch (e) {
        p.push(`${at}.regex is not a valid regular expression: ${e.message}`);
      }
  }
  if (m.json !== void 0) {
    const j = m.json;
    if (!isPlainObject(j))
      p.push(`${at}.json must be { path, equals }`);
    else {
      checkExtractPath(j.path, `${at}.json.path`, p);
      if (!["string", "number", "boolean"].includes(typeof j.equals))
        p.push(`${at}.json.equals must be a string, number or boolean`);
    }
  }
}
var reCache = /* @__PURE__ */ new Map();
var regex = (src) => {
  let r = reCache.get(src);
  if (!r)
    reCache.set(src, r = new RegExp(src));
  return r;
};
function matchErrorRule(rules, ctx) {
  for (const r of rules ?? []) {
    if (r.scenarios && (!ctx.scenario || !r.scenarios.includes(ctx.scenario)))
      continue;
    const m = r.match;
    if (m.status !== void 0) {
      const list2 = Array.isArray(m.status) ? m.status : [m.status];
      if (ctx.status === void 0 || !list2.includes(ctx.status))
        continue;
    }
    if (m.contains !== void 0 && !(ctx.text ?? "").toLowerCase().includes(m.contains.toLowerCase()))
      continue;
    if (m.regex !== void 0 && !regex(m.regex).test(ctx.text ?? ""))
      continue;
    if (m.json !== void 0 && extract(ctx.json, m.json.path) !== m.json.equals)
      continue;
    return r;
  }
  return void 0;
}
function annotate(err, rules, ctx) {
  const r = matchErrorRule(rules, ctx);
  if (!r)
    return err;
  const out = { ...err, hint: r.hint };
  if (r.id !== void 0)
    out.rule = r.id;
  if (err.code === "OUTCOME_UNKNOWN")
    return out;
  if (r.nextAction)
    out.nextAction = r.nextAction;
  if (r.retryable !== void 0)
    out.retryable = r.retryable;
  return out;
}

// node_modules/@miragari/async-exec/dist/emitter.js
var Emitter = class {
  listeners = /* @__PURE__ */ new Map();
  on(event, fn) {
    const list2 = this.listeners.get(event) ?? [];
    list2.push(fn);
    this.listeners.set(event, list2);
    return this;
  }
  off(event, fn) {
    const list2 = this.listeners.get(event);
    if (list2) {
      const i = list2.indexOf(fn);
      if (i >= 0)
        list2.splice(i, 1);
      if (!list2.length)
        this.listeners.delete(event);
    }
    return this;
  }
  once(event, fn) {
    const wrap = (...a) => {
      this.off(event, wrap);
      fn(...a);
    };
    return this.on(event, wrap);
  }
  /** 同步依次调用；监听器抛出的异常向上抛给 emit 的调用方（与 node:events 一致） */
  emit(event, ...args) {
    const list2 = this.listeners.get(event);
    if (!list2?.length)
      return false;
    for (const fn of [...list2])
      fn(...args);
    return true;
  }
  listenerCount(event) {
    return this.listeners.get(event)?.length ?? 0;
  }
  removeAllListeners(event) {
    if (event === void 0)
      this.listeners.clear();
    else
      this.listeners.delete(event);
    return this;
  }
  /** 兼容 node:events 的接口；这里没有监听器数量告警，什么也不做 */
  setMaxListeners(_n) {
    return this;
  }
};

// node_modules/@miragari/async-exec/dist/validation.js
var import_ajv = __toESM(require_ajv(), 1);
var import_ajv_formats = __toESM(require_dist(), 1);
var AJV_OPTIONS = {
  // 入参：补默认值、不做类型转换
  input: { allErrors: true, useDefaults: true, coerceTypes: false, strictSchema: true, strictTypes: false, strictTuples: false, strictRequired: false },
  output: { allErrors: true, coerceTypes: false, strictSchema: true, strictTypes: false, strictTuples: false, strictRequired: false },
  // 元 Schema：verbose 让错误带上 parentSchema，用来给出 “did you mean”
  meta: { allErrors: true, verbose: true, strictSchema: true, strictTypes: false, strictRequired: false }
};
function makeAjv(kind, extra = {}) {
  const ajv = new import_ajv.Ajv({ ...AJV_OPTIONS[kind], ...extra });
  if (kind !== "meta") {
    const addFormats = import_ajv_formats.default.default ?? import_ajv_formats.default;
    addFormats(ajv);
    ajv.addFormat("artifact", true);
  }
  return ajv;
}
function ajvEngine() {
  const instances = {};
  return {
    name: "ajv",
    compile(schema, kind) {
      const ajv = instances[kind] ??= makeAjv(kind);
      return ajv.compile(schema);
    }
  };
}
var current;
var resetters = [];
function validatorEngine() {
  return current ??= ajvEngine();
}
function onValidatorEngineChange(reset) {
  resetters.push(reset);
}

// node_modules/@miragari/async-exec/dist/meta-schema.js
var CAPABILITY_SCHEMA_URL = "https://raw.githubusercontent.com/maoxinxin-xd/async-exec/main/schema/capability.schema.json";
var str = { type: "string", minLength: 1 };
var path = { type: "string" };
var strArray = { type: "array", items: str };
var date = { type: "string", pattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$" };
var nextAction = { enum: ["fix_input", "retry", "wait", "ask_user", "abort"] };
var scalar = { type: ["string", "number", "boolean"] };
var posNum = { type: "number", exclusiveMinimum: 0 };
var EXT = { "^x-": {} };
var httpRequestProps = {
  method: { enum: ["GET", "POST", "PUT", "PATCH", "DELETE"] },
  url: str,
  headers: { type: "object", additionalProperties: { type: "string" } },
  query: { type: "object" },
  body: {}
};
var capabilityMetaSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: CAPABILITY_SCHEMA_URL,
  title: "async-exec capability definition",
  description: "Portable, pure-data definition of a capability for async-exec. Keys starting with `x-` are free for developers.",
  type: "object",
  required: ["id", "input", "completion"],
  // execution 与它的简写 http 二选一（缺少时由注册检查给出更友好的提示）
  not: { required: ["execution", "http"] },
  additionalProperties: false,
  patternProperties: EXT,
  properties: {
    $schema: { type: "string" },
    schemaVersion: { enum: [1], description: "Definition format version." },
    id: { type: "string", pattern: "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$" },
    version: str,
    status: { enum: ["stable", "experimental", "deprecated"] },
    tags: { type: "array", items: { type: "string", pattern: "^[a-z0-9][a-z0-9._-]{0,39}$" }, uniqueItems: true },
    description: { type: "string" },
    config: { type: "object", additionalProperties: { $ref: "#/definitions/configDecl" } },
    input: { type: "object", required: ["type"], properties: { type: { enum: ["object"] } }, description: "JSON Schema of the (shared) input; root must be type object." },
    scenarios: { type: "object", minProperties: 1, propertyNames: { pattern: "^[A-Za-z][A-Za-z0-9_-]{0,63}$" }, additionalProperties: { $ref: "#/definitions/scenario" } },
    intentMap: { type: "object", additionalProperties: { type: "object", additionalProperties: { type: "object" } } },
    rules: { type: "array", items: { anyOf: [str, { $ref: "#/definitions/rule" }] } },
    errors: { type: "array", items: { $ref: "#/definitions/errorRule" } },
    verified: { $ref: "#/definitions/verified" },
    secrets: { type: "object", propertyNames: { pattern: "^[A-Za-z_][A-Za-z0-9_]*$" }, additionalProperties: { $ref: "#/definitions/secretDecl" } },
    execution: {
      type: "object",
      description: 'How the capability is executed. driver defaults to "http" (the only built-in driver). Other drivers come from separate packages, must be named x-\u2026 and validate their own fields.',
      properties: { driver: { anyOf: [{ const: "http" }, { type: "string", pattern: "^x-[a-z0-9][a-z0-9-]{0,61}$" }] } },
      allOf: [
        { if: { anyOf: [{ not: { required: ["driver"] } }, { required: ["driver"], properties: { driver: { const: "http" } } }] }, then: { $ref: "#/definitions/httpExecution" } }
      ]
    },
    http: {
      type: "object",
      required: ["submit"],
      additionalProperties: false,
      description: "Shorthand for `execution` with driver http. Use one or the other.",
      properties: { submit: { $ref: "#/definitions/httpRequest" }, poll: { $ref: "#/definitions/poll" }, cancel: { $ref: "#/definitions/httpRequest" } }
    },
    completion: { $ref: "#/definitions/completion" },
    output: { type: "object", description: "JSON Schema of the task result (after completion.result shaping)." },
    policy: { $ref: "#/definitions/policy" }
  },
  definitions: {
    httpExecution: {
      type: "object",
      required: ["submit"],
      additionalProperties: false,
      properties: { driver: { const: "http" }, submit: { $ref: "#/definitions/httpRequest" }, poll: { $ref: "#/definitions/poll" }, cancel: { $ref: "#/definitions/httpRequest" } }
    },
    httpRequest: { type: "object", required: ["method", "url"], additionalProperties: false, properties: httpRequestProps },
    poll: {
      type: "object",
      required: ["method", "url"],
      additionalProperties: false,
      properties: { ...httpRequestProps, intervalMs: posNum, backoff: posNum, maxIntervalMs: posNum }
    },
    completion: {
      type: "object",
      required: ["mode"],
      additionalProperties: false,
      properties: {
        mode: { enum: ["sync", "poll"] },
        remoteId: path,
        status: {
          type: "object",
          required: ["path", "map"],
          additionalProperties: false,
          properties: {
            path,
            map: { type: "object", additionalProperties: { enum: ["running", "succeeded", "failed", "unknown"] } },
            default: { enum: ["running", "succeeded", "failed", "unknown"] }
          }
        },
        result: {
          description: "A deterministic path, or a map { field: path | { const } } to shape the task result.",
          anyOf: [path, { type: "object", minProperties: 1, additionalProperties: { anyOf: [path, { type: "object", required: ["const"], additionalProperties: false, properties: { const: {} } }] } }]
        },
        error: path,
        progress: path
      }
    },
    policy: {
      type: "object",
      additionalProperties: false,
      properties: {
        submitTimeoutMs: posNum,
        pollTimeoutMs: posNum,
        cancelTimeoutMs: posNum,
        deadlineMs: posNum,
        idempotent: { type: "boolean" },
        idempotencyKeyHeader: str,
        rejectOn5xx: { type: "boolean" },
        maxSubmitAttempts: posNum,
        retryBaseMs: posNum,
        retryMaxMs: posNum,
        maxPollFailures: posNum,
        concurrency: posNum,
        minSubmitIntervalMs: posNum,
        submitRateLimitKey: str
      }
    },
    secretDecl: {
      type: "object",
      additionalProperties: false,
      properties: { description: { type: "string" }, required: { type: "boolean", description: "Default true." } }
    },
    configDecl: {
      type: "object",
      additionalProperties: false,
      properties: { type: { enum: ["string", "number", "boolean"] }, default: scalar, required: { type: "boolean" }, description: { type: "string" }, pattern: { type: "string" }, enum: { type: "array", minItems: 1, items: scalar } }
    },
    check: {
      type: "object",
      required: ["kind"],
      additionalProperties: false,
      properties: {
        kind: { enum: ["pixelArea", "count"] },
        field: str,
        min: { type: "number", minimum: 0 },
        max: { type: "number", minimum: 0 },
        ratio: { type: "array", items: { type: "number", exclusiveMinimum: 0 }, minItems: 2, maxItems: 2 },
        where: { type: "object", additionalProperties: { anyOf: [scalar, { type: "array", items: scalar, minItems: 1 }] } },
        label: str
      }
    },
    scenario: {
      type: "object",
      additionalProperties: false,
      patternProperties: EXT,
      properties: {
        summary: { type: "string" },
        when: { type: "string" },
        input: { type: "object", additionalProperties: false, properties: { required: strArray, properties: { type: "object", additionalProperties: { type: "object" } } } },
        omit: strArray,
        fixed: { type: "object" },
        checks: { type: "array", items: { $ref: "#/definitions/check" } },
        example: { type: "object" }
      }
    },
    rule: {
      type: "object",
      required: ["text"],
      additionalProperties: false,
      patternProperties: EXT,
      properties: { text: str, fields: { type: "array", minItems: 1, items: str }, scenarios: { type: "array", minItems: 1, items: str }, enforcedBy: { enum: ["sdk", "gateway", "upstream", "none"] }, verified: date, evidence: strArray }
    },
    errorRule: {
      type: "object",
      required: ["match", "hint"],
      additionalProperties: false,
      patternProperties: EXT,
      properties: {
        id: str,
        match: {
          type: "object",
          minProperties: 1,
          additionalProperties: false,
          properties: {
            status: { anyOf: [{ type: "integer", minimum: 100, maximum: 599 }, { type: "array", minItems: 1, items: { type: "integer", minimum: 100, maximum: 599 } }] },
            contains: str,
            regex: str,
            json: { type: "object", required: ["path", "equals"], additionalProperties: false, properties: { path, equals: scalar } }
          }
        },
        scenarios: { type: "array", minItems: 1, items: str },
        hint: str,
        nextAction,
        retryable: { type: "boolean" }
      }
    },
    verified: { type: "object", required: ["date"], additionalProperties: false, properties: { date, evidence: strArray, notes: { type: "string" } } }
  }
};
var validator;
onValidatorEngineChange(() => validator = void 0);
function compileMeta() {
  return validator ??= validatorEngine().compile(capabilityMetaSchema, "meta");
}
function validateMeta(def) {
  const { hooks: _hooks, ...plain } = def;
  const data = clone(plain);
  const v = compileMeta();
  if (v(data))
    return [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const e of v.errors ?? []) {
    if (e.schemaPath.includes("/anyOf/") && !e.schemaPath.endsWith("/anyOf"))
      continue;
    if (e.keyword === "if")
      continue;
    const where = e.instancePath ? e.instancePath.slice(1).replace(/\//g, ".") : "(root)";
    let msg;
    if (e.keyword === "additionalProperties") {
      const k = String(e.params.additionalProperty);
      const known = isPlainObject(e.parentSchema?.properties) ? Object.keys(e.parentSchema.properties) : [];
      const sug = closest(k, known);
      msg = `${where}: unknown key "${k}"${sug ? ` \u2014 did you mean "${sug}"?` : ""}${known.length ? ` Known keys: ${known.join(", ")}. Keys starting with "x-" are free for your own data.` : ""}`;
    } else if (e.keyword === "required") {
      msg = `${where}: missing required key "${e.params.missingProperty}"`;
    } else if (e.keyword === "enum") {
      msg = `${where} must be one of: ${e.params.allowedValues.map((x) => JSON.stringify(x)).join(", ")}`;
    } else {
      msg = `${where} ${e.message ?? "is invalid"}`;
    }
    if (!seen.has(msg)) {
      seen.add(msg);
      out.push(msg);
    }
  }
  return out;
}

// node_modules/@miragari/async-exec/dist/schema.js
var POLICY_DEFAULTS = {
  submitTimeoutMs: 6e4,
  pollTimeoutMs: 3e4,
  cancelTimeoutMs: 15e3,
  deadlineMs: 6e5,
  idempotent: false,
  rejectOn5xx: false,
  maxSubmitAttempts: 3,
  retryBaseMs: 500,
  retryMaxMs: 1e4,
  maxPollFailures: 10
};
function resolvePolicy(def) {
  return { ...POLICY_DEFAULTS, ...def.policy ?? {} };
}
var capabilityVersion = (def) => def.version ?? "1";
function hashDef(def) {
  return hashString(JSON.stringify(def));
}
function defineCapability(def) {
  return def;
}
var SCHEMA_MAP_KEYS = ["properties", "$defs", "definitions"];
var SCHEMA_LIST_KEYS = ["prefixItems"];
var SCHEMA_SINGLE_KEYS = ["items", "additionalProperties", "contains"];
function strictify(schema) {
  const node = JSON.parse(JSON.stringify(schema));
  const visit = (n) => {
    if (!isPlainObject(n))
      return;
    const isObj2 = n.type === "object" || isPlainObject(n.properties);
    if (isObj2 && n.additionalProperties === void 0 && !introducesProps(n)) {
      n.additionalProperties = false;
    }
    for (const k of SCHEMA_MAP_KEYS) {
      const m = n[k];
      if (isPlainObject(m))
        Object.values(m).forEach(visit);
    }
    for (const k of SCHEMA_LIST_KEYS) {
      const l = n[k];
      if (Array.isArray(l))
        l.forEach(visit);
    }
    for (const k of SCHEMA_SINGLE_KEYS) {
      const s = n[k];
      if (isPlainObject(s))
        visit(s);
      else if (Array.isArray(s))
        s.forEach(visit);
    }
  };
  visit(node);
  return node;
}
var cache2 = /* @__PURE__ */ new Map();
onValidatorEngineChange(() => cache2.clear());
function compile(def, scenario) {
  const key = `${hashDef(def)}#${scenario ?? ""}`;
  const hit = cache2.get(key);
  if (hit)
    return hit;
  const compiled = {
    validateInput: validatorEngine().compile(strictify(project(def, scenario).schema), "input"),
    validateOutput: def.output ? validatorEngine().compile(def.output, "output") : void 0
  };
  if (cache2.size > 500)
    cache2.clear();
  cache2.set(key, compiled);
  return compiled;
}
function visibleFields(def, scenario) {
  const props = project(def, scenario).schema.properties;
  return isPlainObject(props) ? Object.keys(props) : [];
}
function narrowAnyOf(errors) {
  let out = errors.slice();
  for (const a of errors.filter((e) => e.keyword === "anyOf")) {
    if (!out.includes(a))
      continue;
    const prefix = `${a.schemaPath}/`;
    const inBranch = (e) => e !== a && e.schemaPath.startsWith(prefix) && (e.instancePath === a.instancePath || e.instancePath.startsWith(`${a.instancePath}/`));
    const byBranch = /* @__PURE__ */ new Map();
    for (const e of out) {
      if (!inBranch(e))
        continue;
      const idx = e.schemaPath.slice(prefix.length).split("/")[0];
      byBranch.set(idx, [...byBranch.get(idx) ?? [], e]);
    }
    const typePath = `${a.instancePath}/type`;
    const typeMismatch = (es) => es.some((e) => e.instancePath === typePath && (e.keyword === "const" || e.keyword === "enum"));
    const candidates2 = [...byBranch.values()].filter((es) => !typeMismatch(es));
    let keep;
    if (candidates2.length === 1)
      keep = candidates2[0];
    else if (candidates2.length === 0) {
      const allowed = [...new Set([...byBranch.values()].flat().filter((e) => e.instancePath === typePath).flatMap((e) => e.keyword === "const" ? [e.params.allowedValue] : e.params.allowedValues ?? []))];
      if (!allowed.length)
        continue;
      keep = [{ ...a, keyword: "enum", instancePath: typePath, params: { allowedValues: allowed } }];
    } else
      continue;
    const at = out.indexOf(a);
    const rest = out.filter((e) => e !== a && !inBranch(e));
    out = [...rest.slice(0, at), ...keep, ...rest.slice(at)];
  }
  return out;
}
function explainInputErrors(errors, def, scenario) {
  const own = visibleFields(def, scenario);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const e of narrowAnyOf(errors ?? [])) {
    let issue;
    const path2 = e.instancePath;
    const where = path2 || "(root)";
    if (e.keyword === "additionalProperties") {
      const f = String(e.params.additionalProperty);
      issue = { path: `${path2}/${f}`, keyword: e.keyword, message: path2 ? `${where} has unknown field "${f}"` : explainUnknownField(def, scenario, f, own) };
    } else if (e.keyword === "required") {
      const f = String(e.params.missingProperty);
      issue = { path: `${path2}/${f}`, keyword: e.keyword, message: `missing required field "${f}"${path2 ? ` in ${where}` : ""}` };
    } else if (e.keyword === "enum") {
      const allowed = e.params.allowedValues;
      issue = { path: path2, keyword: e.keyword, allowed, message: `${where} must be one of: ${allowed.map((v) => JSON.stringify(v)).join(", ")}` };
    } else if (e.keyword === "const") {
      const allowed = [e.params.allowedValue];
      issue = { path: path2, keyword: e.keyword, allowed, message: `${where} must be ${JSON.stringify(allowed[0])}` };
    } else {
      issue = { path: path2, keyword: e.keyword, message: `${where} ${e.message ?? "is invalid"}` };
    }
    const key = `${issue.path}|${issue.message}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(issue);
    }
  }
  return out;
}
function formatAjvErrors(errors) {
  return (errors ?? []).map((e) => `${e.instancePath || "(root)"} ${e.message ?? "invalid"}${e.params && "additionalProperty" in e.params ? ` "${String(e.params.additionalProperty)}"` : ""}`).join("; ");
}
var DEFAULT_DRIVERS = builtinRegistry();
function validateCapability(def, opts = {}) {
  const drivers = opts.drivers ?? DEFAULT_DRIVERS;
  const p = [];
  if (!def || typeof def !== "object")
    throw new CapabilityError("Capability must be an object");
  if (typeof def.id !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(def.id)) {
    p.push("id must match /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/");
  }
  if (def.version !== void 0 && (typeof def.version !== "string" || !def.version))
    p.push("version must be a non-empty string");
  if (!isPlainObject(def.input) || def.input.type !== "object")
    p.push('input must be a JSON Schema with type: "object"');
  if (def.output !== void 0 && !isPlainObject(def.output))
    p.push("output must be a JSON Schema object");
  const exec = def.execution ?? def.http;
  const ek = execKey(def);
  if (def.execution && def.http)
    p.push('use either "execution" or its shorthand "http", not both');
  else if (!exec)
    p.push('"execution" is required (or its shorthand "http")');
  else if (!isPlainObject(exec))
    p.push(`${ek} must be an object`);
  const c = def.completion;
  if (!isPlainObject(c) || c.mode !== "sync" && c.mode !== "poll") {
    p.push('completion.mode must be "sync" or "poll"');
  } else if (c.mode === "poll") {
    if (!c.remoteId)
      p.push("completion.remoteId (JSONPath) is required in poll mode");
    if (!c.status || !c.status.path || !isPlainObject(c.status.map) || Object.keys(c.status.map).length === 0) {
      p.push("completion.status.{path,map} is required in poll mode");
    } else {
      const ok = /* @__PURE__ */ new Set(["running", "succeeded", "failed", "unknown"]);
      for (const [k, v] of Object.entries(c.status.map))
        if (!ok.has(v))
          p.push(`completion.status.map["${k}"] must be running|succeeded|failed|unknown`);
      if (c.status.default !== void 0 && !ok.has(c.status.default))
        p.push("completion.status.default must be running|succeeded|failed|unknown");
    }
  }
  if (exec && isPlainObject(exec) && !(def.execution && def.http)) {
    const e = execOf(def);
    const driver = drivers.get(e.driver);
    if (!driver)
      p.push(`${ek}.driver "${e.driver}" is not supported (available: ${[...drivers.keys()].join(", ")})`);
    else
      p.push(...driver.validate(e, { label: ek, mode: isPlainObject(c) ? c.mode : void 0 }));
  }
  checkSecrets(def, p);
  checkScenarios(def, p);
  checkHooks(def, p);
  checkCatalog(def, p);
  if (def.config !== void 0) {
    if (!isPlainObject(def.config))
      p.push("config must be an object of declarations");
    else
      for (const [name, decl] of Object.entries(def.config))
        checkConfigDecl(name, decl, p);
  }
  const pol = def.policy ?? {};
  for (const [k, v] of Object.entries(pol)) {
    if (k === "idempotent" || k === "rejectOn5xx") {
      if (typeof v !== "boolean")
        p.push(`policy.${k} must be boolean`);
    } else if (k === "idempotencyKeyHeader" || k === "submitRateLimitKey") {
      if (typeof v !== "string" || !v)
        p.push(`policy.${k} must be a non-empty string`);
    } else if (!(typeof v === "number" && Number.isFinite(v) && v > 0)) {
      p.push(`policy.${k} must be a positive number`);
    }
  }
  if (pol.idempotencyKeyHeader && !pol.idempotent) {
    p.push("policy.idempotencyKeyHeader only makes sense with policy.idempotent: true");
  }
  if (p.length) {
    const typos = validateMeta(def).filter((m) => m.includes("unknown key"));
    throw new CapabilityError(`Invalid capability "${def?.id}"`, [...typos, ...p]);
  }
  const metaProblems = validateMeta(def);
  if (metaProblems.length)
    throw new CapabilityError(`Invalid capability "${def.id}"`, metaProblems);
  const schemaProblems = [];
  for (const sc of scenarioNames(def)) {
    try {
      compile(def, sc);
    } catch (e) {
      schemaProblems.push(`${sc ? `scenario "${sc}": ` : ""}${e.message}`);
    }
  }
  if (schemaProblems.length)
    throw new CapabilityError(`Invalid JSON Schema in capability "${def.id}"`, schemaProblems);
  const { errors, report } = analyzeCapability(def, drivers);
  if (errors.length)
    throw new CapabilityError(`Invalid capability "${def.id}"`, errors);
  report.scenarios = def.scenarios ? Object.keys(def.scenarios) : [];
  report.portable = !def.hooks?.validate && !def.hooks?.result;
  for (const k of ["validate", "result"]) {
    const h = def.hooks?.[k];
    if (h)
      report.warnings.push(`uses a ${k} code hook (non-portable; not visible to agents or other-language implementations): ${h.description}`);
  }
  return report;
}
var CONFIG_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
var scalar2 = (v) => ["string", "number", "boolean"].includes(typeof v) && !(typeof v === "number" && !Number.isFinite(v));
function checkConfigDecl(name, raw, p) {
  const at = `config.${name}`;
  if (!CONFIG_NAME.test(name))
    p.push(`${at}: name must match /^[A-Za-z_][A-Za-z0-9_]*$/`);
  if (!isPlainObject(raw))
    return void p.push(`${at} must be an object`);
  const decl = raw;
  const type = decl.type ?? "string";
  if (!["string", "number", "boolean"].includes(type))
    p.push(`${at}.type must be string|number|boolean`);
  if (decl.required !== void 0 && typeof decl.required !== "boolean")
    p.push(`${at}.required must be boolean`);
  if (decl.description !== void 0 && typeof decl.description !== "string")
    p.push(`${at}.description must be a string`);
  if (decl.pattern !== void 0) {
    if (type !== "string")
      p.push(`${at}.pattern only applies to type "string"`);
    else
      try {
        new RegExp(decl.pattern);
      } catch (e) {
        p.push(`${at}.pattern is not a valid regular expression: ${e.message}`);
      }
  }
  if (decl.enum !== void 0 && (!Array.isArray(decl.enum) || decl.enum.length === 0 || !decl.enum.every(scalar2))) {
    p.push(`${at}.enum must be a non-empty array of strings/numbers/booleans`);
  }
  if (decl.default !== void 0) {
    const r = coerceConfig(decl, decl.default);
    if (!r.ok)
      p.push(`${at}.default: ${r.error}`);
  }
}
function coerceConfig(decl, raw) {
  const type = decl.type ?? "string";
  let value2;
  if (type === "string") {
    if (!scalar2(raw))
      return { ok: false, error: `expected a string, got ${typeof raw}` };
    value2 = String(raw);
  } else if (type === "number") {
    const n = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
    if (!Number.isFinite(n))
      return { ok: false, error: `expected a number, got ${JSON.stringify(raw)}` };
    value2 = n;
  } else {
    if (typeof raw === "boolean")
      value2 = raw;
    else if (raw === "true")
      value2 = true;
    else if (raw === "false")
      value2 = false;
    else
      return { ok: false, error: `expected a boolean (true/false), got ${JSON.stringify(raw)}` };
  }
  if (decl.pattern !== void 0 && typeof value2 === "string") {
    let re;
    try {
      re = new RegExp(decl.pattern);
    } catch {
      return { ok: false, error: `pattern ${JSON.stringify(decl.pattern)} is not a valid regular expression` };
    }
    if (!re.test(value2))
      return { ok: false, error: `${JSON.stringify(value2)} does not match pattern ${decl.pattern}` };
  }
  if (decl.enum && !decl.enum.some((e) => e === value2)) {
    return { ok: false, error: `${JSON.stringify(value2)} is not one of ${JSON.stringify(decl.enum)}` };
  }
  return { ok: true, value: value2 };
}
function checkScenarios(def, p) {
  if (def.scenarios === void 0)
    return;
  const sc = def.scenarios;
  if (!isPlainObject(sc) || Object.keys(sc).length === 0)
    return void p.push("scenarios must be a non-empty object");
  const sharedProps = isPlainObject(def.input?.properties) ? def.input.properties : {};
  for (const [name, raw] of Object.entries(sc)) {
    const at = `scenarios.${name}`;
    if (!SCENARIO_NAME.test(name))
      p.push(`${at}: name must match ${SCENARIO_NAME}`);
    if (!isPlainObject(raw)) {
      p.push(`${at} must be an object`);
      continue;
    }
    const s = raw;
    const SC_KEYS = ["summary", "when", "input", "omit", "fixed", "checks", "example"];
    for (const k of Object.keys(s)) {
      if (SC_KEYS.includes(k) || k.startsWith("x-"))
        continue;
      const sug = closest(k, SC_KEYS);
      p.push(`${at}: unknown key "${k}"${sug ? ` \u2014 did you mean "${sug}"?` : ""} Known keys: ${SC_KEYS.join(", ")}. Keys starting with "x-" are free for your own data.`);
    }
    for (const k of ["summary", "when"])
      if (s[k] !== void 0 && typeof s[k] !== "string")
        p.push(`${at}.${k} must be a string`);
    if (s.input !== void 0) {
      if (!isPlainObject(s.input))
        p.push(`${at}.input must be an object`);
      else {
        for (const k of Object.keys(s.input))
          if (!["required", "properties"].includes(k))
            p.push(`${at}.input: unknown key "${k}" (only "required" and "properties" are allowed; use "omit"/"fixed" for the rest)`);
        if (s.input.properties !== void 0) {
          if (!isPlainObject(s.input.properties))
            p.push(`${at}.input.properties must be an object`);
          else
            for (const [k, v] of Object.entries(s.input.properties))
              if (!isPlainObject(v))
                p.push(`${at}.input.properties.${k} must be a JSON Schema object`);
        }
        if (s.input.required !== void 0 && (!Array.isArray(s.input.required) || !s.input.required.every((x) => typeof x === "string")))
          p.push(`${at}.input.required must be an array of strings`);
      }
    }
    if (s.omit !== void 0) {
      if (!Array.isArray(s.omit) || !s.omit.every((x) => typeof x === "string"))
        p.push(`${at}.omit must be an array of strings`);
      else
        for (const k of s.omit)
          if (!(k in sharedProps))
            p.push(`${at}.omit: "${k}" is not a shared input property`);
    }
    if (s.fixed !== void 0 && !isPlainObject(s.fixed))
      p.push(`${at}.fixed must be an object`);
    if (s.example !== void 0 && !isPlainObject(s.example))
      p.push(`${at}.example must be an object`);
    if (s.checks !== void 0 && !Array.isArray(s.checks))
      p.push(`${at}.checks must be an array`);
    let props;
    try {
      const pr = project(def, name);
      props = isPlainObject(pr.schema.properties) ? pr.schema.properties : {};
      for (const k of Object.keys(pr.fixed)) {
        if (k in props)
          p.push(`${at}.fixed: "${k}" is also a visible input field; a fixed field cannot be passed by the caller (remove it from the input or from fixed)`);
      }
      for (const k of Array.isArray(pr.schema.required) ? pr.schema.required : []) {
        if (!(k in props))
          p.push(`${at}.input.required: "${k}" is not a field of this scenario`);
      }
      for (const [i, c] of pr.checks.entries()) {
        const cat = `${at}.checks[${i}]`;
        if (!isPlainObject(c) || c.kind !== "pixelArea" && c.kind !== "count") {
          p.push(`${cat}: unknown check kind ${JSON.stringify(c?.kind)} (supported: "pixelArea", "count")`);
          continue;
        }
        if (typeof c.field !== "string" || !(c.field in props))
          p.push(`${cat}.field: "${String(c.field)}" is not a field of this scenario`);
        if (c.kind === "count") {
          for (const k of ["min", "max"])
            if (c[k] !== void 0 && !(Number.isInteger(c[k]) && c[k] >= 0))
              p.push(`${cat}.${k} must be a non-negative integer`);
          if (c.min !== void 0 && c.max !== void 0 && c.min > c.max)
            p.push(`${cat}: min is greater than max`);
          if (c.min === void 0 && c.max === void 0)
            p.push(`${cat}: count needs at least one of min, max`);
          if (c.where !== void 0 && (!isPlainObject(c.where) || !Object.keys(c.where).length))
            p.push(`${cat}.where must be a non-empty object (item key \u2192 value or list of values)`);
          const f = props[c.field];
          if (f && f.type !== void 0 && f.type !== "array" && !(Array.isArray(f.type) && f.type.includes("array")))
            p.push(`${cat}.field: "${c.field}" is not an array field`);
          continue;
        }
        for (const k of ["min", "max"])
          if (c[k] !== void 0 && !(typeof c[k] === "number" && c[k] >= 0))
            p.push(`${cat}.${k} must be a non-negative number`);
        if (c.min !== void 0 && c.max !== void 0 && c.min > c.max)
          p.push(`${cat}: min is greater than max`);
        if (c.ratio !== void 0 && !(Array.isArray(c.ratio) && c.ratio.length === 2 && c.ratio[0] > 0 && c.ratio[0] <= c.ratio[1]))
          p.push(`${cat}.ratio must be [min, max] with 0 < min <= max`);
        if (c.min === void 0 && c.max === void 0 && c.ratio === void 0)
          p.push(`${cat}: pixelArea needs at least one of min, max, ratio`);
      }
    } catch (e) {
      p.push(`${at}: ${e.message}`);
    }
  }
}
function checkHooks(def, p) {
  const h = def.hooks;
  if (h === void 0)
    return;
  if (!isPlainObject(h))
    return void p.push("hooks must be an object");
  for (const k of Object.keys(h))
    if (k !== "validate" && k !== "result")
      p.push(`hooks: unknown key "${k}" (supported: validate, result)`);
  for (const k of ["validate", "result"]) {
    const v = h[k];
    if (v === void 0)
      continue;
    if (!isPlainObject(v) || typeof v.run !== "function") {
      p.push(`hooks.${k} must be { description, run(\u2026) }`);
      continue;
    }
    if (typeof v.description !== "string" || v.description.trim().length < 10) {
      p.push(`hooks.${k}.description is required (\u226510 characters): a code hook is invisible to agents, so say in plain words what it does`);
    }
  }
}
var SECRET_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
function checkSecrets(def, p) {
  if (def.secrets === void 0)
    return;
  if (!isPlainObject(def.secrets))
    return void p.push("secrets must be an object of declarations");
  for (const [name, raw] of Object.entries(def.secrets)) {
    const at = `secrets.${name}`;
    if (!SECRET_NAME.test(name))
      p.push(`${at}: name must match /^[A-Za-z_][A-Za-z0-9_]*$/`);
    if (!isPlainObject(raw)) {
      p.push(`${at} must be an object`);
      continue;
    }
    for (const k of Object.keys(raw)) {
      if (k === "description" || k === "required")
        continue;
      const sug = closest(k, ["description", "required"]);
      p.push(`${at}: unknown key "${k}"${sug ? ` \u2014 did you mean "${sug}"?` : ""}`);
    }
    if (raw.description !== void 0 && typeof raw.description !== "string")
      p.push(`${at}.description must be a string`);
    if (raw.required !== void 0 && typeof raw.required !== "boolean")
      p.push(`${at}.required must be boolean`);
  }
}

// node_modules/@miragari/async-exec/dist/types.js
var TERMINAL_STATUSES = /* @__PURE__ */ new Set([
  "succeeded",
  "failed",
  "unknown",
  "cancelled"
]);
var isTerminal = (s) => TERMINAL_STATUSES.has(s);

// node_modules/@miragari/async-exec/dist/executor.js
var DAY = 864e5;
function composeArtifactHooks(...list2) {
  const active = list2.filter((h) => Boolean(h));
  const inputHooks = active.filter((h) => typeof h.resolveInput === "function");
  const outputHooks = active.filter((h) => typeof h.materializeOutput === "function");
  return {
    ...inputHooks.length ? {
      async resolveInput(input, ctx) {
        let current2 = input;
        for (const h of inputHooks) {
          current2 = await h.resolveInput(current2, ctx);
        }
        return current2;
      }
    } : {},
    ...outputHooks.length ? {
      async materializeOutput(result, ctx) {
        let current2 = result;
        for (const h of outputHooks) {
          current2 = await h.materializeOutput(current2, ctx);
        }
        return current2;
      }
    } : {}
  };
}
function composeExecutorHooks(...list2) {
  const active = list2.filter((h) => Boolean(h));
  const beforeHooks = active.filter((h) => typeof h.beforeSubmit === "function");
  const attemptHooks = active.filter((h) => typeof h.onAttemptResult === "function");
  const terminalHooks = active.filter((h) => typeof h.afterTerminal === "function");
  return {
    ...beforeHooks.length ? {
      async beforeSubmit(ctx) {
        let currentScope = ctx.scope ? { ...ctx.scope } : void 0;
        let currentInput = ctx.input;
        let mergedPatch;
        let inputChanged = false;
        for (const h of beforeHooks) {
          const decision = await h.beforeSubmit({
            ...ctx,
            input: currentInput,
            ...currentScope !== void 0 ? { scope: { ...currentScope } } : {}
          });
          if (!decision)
            continue;
          if ("reject" in decision)
            return decision;
          if (decision.scopePatch) {
            mergedPatch = { ...mergedPatch ?? {}, ...decision.scopePatch };
            currentScope = { ...currentScope ?? {}, ...decision.scopePatch };
          }
          if ("input" in decision && decision.input !== void 0) {
            currentInput = decision.input;
            inputChanged = true;
          }
        }
        if (!mergedPatch && !inputChanged)
          return void 0;
        return {
          ...mergedPatch ? { scopePatch: mergedPatch } : {},
          ...inputChanged ? { input: currentInput } : {}
        };
      }
    } : {},
    ...attemptHooks.length ? {
      async onAttemptResult(ctx) {
        for (const h of attemptHooks) {
          await h.onAttemptResult(ctx);
        }
      }
    } : {},
    ...terminalHooks.length ? {
      async afterTerminal(ctx) {
        for (const h of terminalHooks) {
          await h.afterTerminal(ctx);
        }
      }
    } : {}
  };
}
var mkErr = taskError;
var extensionsOf = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k.startsWith("x-")));
function normalizeScope(scope) {
  if (scope === void 0)
    return void 0;
  if (!isPlainObject(scope))
    throw new Error("SubmitOptions.scope must be a plain Record<string, string>");
  const out = {};
  for (const [k, v] of Object.entries(scope)) {
    if (typeof v !== "string")
      throw new Error(`SubmitOptions.scope["${k}"] must be a string`);
    out[k] = v;
  }
  return out;
}
function toPublic(r) {
  return {
    id: r.id,
    capabilityId: r.capabilityId,
    scenario: r.scenario,
    capabilityVersion: r.capabilityVersion,
    status: r.status,
    ...r.scope !== void 0 ? { scope: clone(r.scope) } : {},
    input: r.input,
    remoteId: r.remoteId,
    progress: r.progress,
    result: r.result,
    error: r.error,
    remoteCancelled: r.remoteCancelled,
    resolution: r.resolution,
    submitting: r.submitting && !isTerminal(r.status),
    startedAt: r.startedAt,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    finishedAt: r.finishedAt
  };
}
var storeOwners = /* @__PURE__ */ new WeakMap();
var Executor = class extends Emitter {
  store;
  mode;
  secrets;
  configProvider;
  drivers;
  defaults;
  artifacts;
  lifecycleHooks;
  config;
  capabilityConfig;
  maxConcurrency;
  concurrencyKey;
  submitRateLimitKey;
  /** 按限流桶维护下一次允许发起 submit 的时间戳（毫秒）与上游 429 冷却截止时间，仅作用于 submit，不阻塞 poll */
  submitBuckets = /* @__PURE__ */ new Map();
  retentionMs;
  log;
  now;
  random;
  caps = /* @__PURE__ */ new Map();
  hooks = /* @__PURE__ */ new Map();
  // 函数不能进 JSON 快照，单独存
  queue = [];
  slotOf = /* @__PURE__ */ new Map();
  // taskId → poolKey
  activeBy = /* @__PURE__ */ new Map();
  // poolKey → 在途数
  timers = /* @__PURE__ */ new Map();
  controllers = /* @__PURE__ */ new Map();
  housekeeping;
  started = false;
  stopped = false;
  constructor(opts) {
    super();
    this.setMaxListeners(0);
    this.store = opts.store;
    this.mode = opts.mode ?? "worker";
    this.secrets = opts.secrets ?? (() => void 0);
    this.configProvider = opts.configProvider;
    const reg = /* @__PURE__ */ new Map();
    for (const d of builtinDrivers({
      fetch: opts.fetch,
      resolveFetch: opts.resolveFetch,
      validateUrl: opts.validateUrl,
      transformRequest: opts.transformRequest,
      transformResponse: opts.transformResponse
    }))
      reg.set(d.name, d);
    for (const d of opts.drivers ?? []) {
      if (!reg.has(d.name) && !/^x-[a-z0-9][a-z0-9-]{0,61}$/.test(d.name)) {
        throw new Error(`Custom driver "${d.name}" must be named x-\u2026 (official drivers: ${[...reg.keys()].join(", ")})`);
      }
      reg.set(d.name, d);
    }
    this.drivers = reg;
    this.defaults = opts.defaults ?? {};
    this.artifacts = Array.isArray(opts.artifacts) ? composeArtifactHooks(...opts.artifacts) : opts.artifacts ?? {};
    this.lifecycleHooks = Array.isArray(opts.hooks) ? composeExecutorHooks(...opts.hooks) : opts.hooks ?? {};
    this.config = opts.config ?? {};
    this.capabilityConfig = opts.capabilityConfig ?? {};
    this.maxConcurrency = opts.maxConcurrency ?? 32;
    this.concurrencyKey = opts.concurrencyKey;
    this.submitRateLimitKey = opts.submitRateLimitKey;
    this.retentionMs = opts.retentionMs ?? 30 * DAY;
    this.log = opts.logger ?? (() => {
    });
    this.now = opts.now ?? Date.now;
    this.random = opts.random ?? Math.random;
    if (this.mode === "stateless")
      this.started = true;
  }
  // ───────────────────────── 注册 ─────────────────────────
  /** 注册能力。定义有问题（语法、引用不存在等）会抛 CapabilityError；可疑之处通过返回值与 logger 报告。 */
  register(def) {
    const report = validateCapability(def, { drivers: this.drivers });
    const { problems } = this.resolveConfig(def, Boolean(this.configProvider));
    if (problems.length)
      throw new CapabilityError(`Invalid configuration for capability "${def.id}"`, problems);
    const existing = this.caps.get(def.id);
    if (existing && capabilityVersion(existing) === capabilityVersion(def) && hashDef(existing) !== hashDef(def)) {
      throw new CapabilityError(`Capability "${def.id}" version "${capabilityVersion(def)}" is already registered with different content; bump the version`);
    }
    const bad = [];
    for (const [name, sc] of Object.entries(def.scenarios ?? {})) {
      if (!sc.example)
        continue;
      const r = this.prepareStatic(def, name, sc.example);
      if (!r.ok)
        bad.push(`scenarios.${name}.example is invalid: ${r.error.message}`);
    }
    if (bad.length)
      throw new CapabilityError(`Invalid capability "${def.id}"`, bad);
    this.caps.set(def.id, clone(def));
    if (def.hooks?.validate || def.hooks?.result)
      this.hooks.set(def.id, { validate: def.hooks.validate, result: def.hooks.result });
    else
      this.hooks.delete(def.id);
    for (const w of report.warnings)
      this.log({ level: "warn", msg: "capability warning", capabilityId: def.id, warning: w });
    return report;
  }
  /**
   * 检查所有已注册能力声明的必填密钥，SecretProvider 是否都能提供。适合启动时调用，早一点发现缺密钥。
   * **只返回缺失的名字（和说明），从不返回密钥的值。**
   */
  async verifySecrets() {
    const missing = [];
    const cacheByName = this.secrets.length <= 1;
    const cache3 = /* @__PURE__ */ new Map();
    for (const def of this.caps.values()) {
      for (const [name, decl] of Object.entries(def.secrets ?? {})) {
        if (decl.required === false)
          continue;
        let has = cacheByName ? cache3.get(name) : void 0;
        if (has === void 0) {
          const v = await this.secrets(name, { capabilityId: def.id });
          has = v !== void 0 && v !== "";
          if (cacheByName)
            cache3.set(name, has);
        }
        if (!has) {
          missing.push({ capabilityId: def.id, secret: name, ...decl.description ? { description: decl.description } : {} });
        }
      }
    }
    return { ok: missing.length === 0, missing };
  }
  // ───────────────────────── 生命周期 ─────────────────────────
  /** 崩溃恢复并开始工作。createExecutor() 会自动调用。stateless 模式下不独占 Store、不启后台定时器。 */
  async start() {
    if (this.mode === "stateless") {
      this.started = true;
      this.stopped = false;
      return;
    }
    if (this.started)
      return;
    const owner = storeOwners.get(this.store);
    if (owner && owner !== this) {
      throw new StoreInUseError("This store is already used by another running executor. async-exec supports a single executor per store; stop() the other one first.");
    }
    storeOwners.set(this.store, this);
    this.started = true;
    this.stopped = false;
    const now = this.now();
    for (const rec of await this.store.listByStatuses(["running"])) {
      this.acquireSlot(rec.id, this.poolKey(rec.capabilityId, rec.scenario, rec.scope));
      this.schedulePoll(rec.id, Math.max(0, (rec.nextPollAt ?? now) - now));
    }
    for (const rec of await this.store.listByStatuses(["pending"])) {
      if (rec.submitting) {
        if (resolvePolicy(rec.capabilitySnapshot).idempotent) {
          await this.save(rec.id, { submitting: false }, ["pending"]);
        } else {
          await this.finish(rec.id, "unknown", {
            error: mkErr("OUTCOME_UNKNOWN", "Process stopped while the submit request was in flight; the upstream may have accepted it. Not resent.", "unknown")
          });
          continue;
        }
      }
      this.enqueue(rec);
    }
    const sweep = () => {
      Promise.resolve(this.store.deleteFinishedBefore(this.now() - this.retentionMs)).catch((e) => this.log({ level: "warn", msg: "retention sweep failed", error: String(e) }));
    };
    sweep();
    this.housekeeping = setInterval(sweep, 36e5);
    this.housekeeping.unref?.();
    this.dispatch();
  }
  /**
   * 停止后台工作：清定时器、中断在途请求，但不修改任务状态（下次 start 时按崩溃恢复规则处理）。
   * 不关闭 store。
   */
  stop() {
    if (storeOwners.get(this.store) === this)
      storeOwners.delete(this.store);
    this.stopped = true;
    this.started = false;
    for (const t of this.timers.values())
      clearTimeout(t);
    this.timers.clear();
    for (const c of this.controllers.values())
      c.abort();
    this.controllers.clear();
    if (this.housekeeping)
      clearInterval(this.housekeeping);
    this.queue = [];
    this.slotOf.clear();
    this.activeBy.clear();
  }
  // ───────────────────────── 对外 API ─────────────────────────
  async createTaskRecord(address, params, opts, immediate) {
    const { id, scenario } = parseAddress(address);
    const def = this.caps.get(id);
    if (!def)
      throw new CapabilityNotFoundError(id);
    if (def.scenarios) {
      const names = Object.keys(def.scenarios);
      if (!scenario)
        throw new ScenarioError(`Capability "${id}" has scenarios (${names.join(", ")}); use "${id}#<scenario>", e.g. "${id}#${names[0]}"`);
      if (!def.scenarios[scenario])
        throw new ScenarioError(`Capability "${id}" has no scenario "${scenario}"; available: ${names.join(", ")}`);
    } else if (scenario !== void 0) {
      throw new ScenarioError(`Capability "${id}" has no scenarios; use "${id}" without "#${scenario}"`);
    }
    let scope = normalizeScope(opts.scope);
    if (opts.clientRequestId) {
      const dup = await this.store.findByClientRequestId(id, opts.clientRequestId, scenario);
      if (dup)
        return { rec: dup, existed: true, inputValid: dup.status !== "failed" };
    }
    let effectiveParams = params;
    if (this.lifecycleHooks.beforeSubmit) {
      const decision = await this.lifecycleHooks.beforeSubmit({
        address: addressOf(def.id, scenario),
        capabilityId: def.id,
        ...scenario !== void 0 ? { scenario } : {},
        input: effectiveParams,
        ...scope !== void 0 ? { scope: { ...scope } } : {},
        ...opts.clientRequestId !== void 0 ? { clientRequestId: opts.clientRequestId } : {},
        immediate
      });
      if (decision) {
        if ("reject" in decision) {
          throw new SubmitRejectedError(decision.reject);
        }
        if (decision.scopePatch) {
          scope = normalizeScope({ ...scope ?? {}, ...decision.scopePatch });
        }
        if ("input" in decision && decision.input !== void 0) {
          effectiveParams = decision.input;
        }
      }
    }
    const prepared = await this.prepareInput(def, scenario, effectiveParams);
    const now = this.now();
    const rec = {
      id: uuidv7(now),
      capabilityId: def.id,
      scenario,
      capabilityVersion: capabilityVersion(def),
      capabilitySnapshot: def,
      status: prepared.ok ? "pending" : "failed",
      submitting: false,
      ...scope !== void 0 ? { scope } : {},
      input: prepared.ok ? prepared.input : prepared.raw,
      clientRequestId: opts.clientRequestId,
      error: prepared.ok ? void 0 : prepared.error,
      submitAttempts: 0,
      pollCount: 0,
      pollFailures: 0,
      createdAt: now,
      updatedAt: now,
      finishedAt: prepared.ok ? void 0 : now
    };
    try {
      await this.store.insert(rec);
    } catch (e) {
      if (e instanceof ClientRequestConflictError && opts.clientRequestId) {
        const dup = await this.store.findByClientRequestId(id, opts.clientRequestId, scenario);
        if (dup)
          return { rec: dup, existed: true, inputValid: dup.status !== "failed" };
      }
      throw e;
    }
    this.emitUpdate(rec);
    if (!prepared.ok) {
      await this.notifyTerminal(rec, "validation_failed");
    }
    return { rec, existed: false, inputValid: prepared.ok };
  }
  /**
   * 立即返回 taskId。入参不合法时任务直接是 failed(VALIDATION)，调用方只需一条处理路径。
   * `address` 是能力 id；能力定义了场景时写成 `id#场景`（地址写错属于调用方式错误，直接抛 ScenarioError）。
   * - `worker` 模式下自动入队并后台提交；
   * - `stateless` 模式下仅落库 `pending`（若希望在当前请求内直接发上游，请调用 `submitNow()`）。
   */
  async submit(address, params, opts = {}) {
    if (this.stopped || !this.started)
      throw new Error("Executor is not running");
    const { rec, existed, inputValid } = await this.createTaskRecord(address, params, opts, false);
    if (!existed && inputValid && this.mode === "worker") {
      this.enqueue(rec);
      this.dispatch();
    }
    return { taskId: rec.id };
  }
  /**
   * 无状态立即提交（同时兼容 `stateless` 与 `worker` 模式）：
   * 校验入参 → 落库 → 原子认领（`submitting: false → true`）→ 立即向远端发出 submit 请求。
   * - 异步轮询型能力拿到 `remoteId` 后保存 `running` 并立即返回（`stateless` 模式不挂内存定时器）；
   * - 同步阻塞型能力等待上游完成、转存资产并保存终态后返回；
   * - 重复 `clientRequestId` 直接收敛到已有任务，绝不重复提交。
   */
  async submitNow(address, params, opts = {}) {
    if (this.stopped || !this.started)
      throw new Error("Executor is not running");
    const { rec, existed, inputValid } = await this.createTaskRecord(address, params, opts, true);
    if (!inputValid)
      return toPublic(rec);
    if (existed && (rec.status !== "pending" || rec.submitting)) {
      return toPublic(rec);
    }
    await this.runTask(rec.id, { atomicClaim: true });
    const latest = await this.store.get(rec.id);
    return toPublic(latest ?? rec);
  }
  /**
   * 人工/外部对账：给一个 `unknown`（结果不明）的任务一个确定的结论。
   *
   * SDK 无法自己判断“上游到底执行没有”（那会重复计费或丢结果），只能由人或外部对账流程到上游核对后告知：
   *  - `succeeded`：确认已成功，并提供结果（按 output Schema 校验，不符则抛 ResolveError、不改任务）
   *  - `failed`：确认上游**没有**执行，可以安全重新提交；必须写 `note` 说明依据
   *  - `track`：确认上游有这个任务（给 `remoteId`），接上继续轮询（仅轮询模式的能力）
   *
   * 只能作用于 `unknown`；结论与审计信息（`note`、`by`、时间）记在 `task.resolution`。
   * 用 `list({ status: "unknown" })` 找出待对账的任务。
   */
  async resolve(taskId, input) {
    if (this.stopped || !this.started)
      throw new Error("Executor is not running");
    const rec = await this.store.get(taskId);
    if (!rec)
      throw new ResolveError(`Task "${taskId}" not found`);
    if (rec.status !== "unknown")
      throw new ResolveError(`Task "${taskId}" is "${rec.status}"; only tasks in "unknown" can be resolved`);
    if (!isPlainObject(input))
      throw new ResolveError("resolve() needs { outcome, \u2026 }");
    for (const [k, max] of [["note", 2e3], ["by", 200]]) {
      const v = input[k];
      if (v !== void 0 && (typeof v !== "string" || v.length > max))
        throw new ResolveError(`${k} must be a string of at most ${max} characters`);
    }
    const at = this.now();
    const resolution = { outcome: input.outcome, at, ...input.note !== void 0 ? { note: input.note } : {}, ...input.by !== void 0 ? { by: input.by } : {} };
    const def = rec.capabilitySnapshot;
    let patch;
    switch (input.outcome) {
      case "succeeded": {
        if (input.result === void 0)
          throw new ResolveError('outcome "succeeded" needs a result');
        let result;
        try {
          result = clone(input.result);
        } catch {
          throw new ResolveError("result is not JSON-serializable");
        }
        const { validateOutput } = compile(def, rec.scenario);
        if (validateOutput && !validateOutput(result))
          throw new ResolveError(`result does not match the output schema: ${formatAjvErrors(validateOutput.errors)}`);
        patch = { status: "succeeded", result, progress: 1, error: void 0, finishedAt: at };
        break;
      }
      case "failed": {
        if (typeof input.note !== "string" || !input.note.trim())
          throw new ResolveError('outcome "failed" needs a note saying how you confirmed the upstream did not execute it');
        patch = {
          status: "failed",
          error: { code: "UPSTREAM_REJECTED", message: `Reconciled as not executed upstream: ${input.note.trim()}`, retryable: true, acceptedByUpstream: false, nextAction: "retry" },
          finishedAt: at
        };
        break;
      }
      case "track": {
        if (def.completion.mode !== "poll")
          throw new ResolveError('outcome "track" only applies to poll-mode capabilities (this one is sync)');
        if (typeof input.remoteId !== "string" || !input.remoteId.trim())
          throw new ResolveError('outcome "track" needs the upstream remoteId');
        patch = {
          status: "running",
          remoteId: input.remoteId.trim(),
          error: void 0,
          finishedAt: void 0,
          submitting: false,
          pollCount: 0,
          pollFailures: 0,
          nextPollAt: at,
          deadlineAt: at + resolvePolicy(def).deadlineMs
        };
        break;
      }
      default:
        throw new ResolveError(`unknown outcome "${String(input.outcome)}" (use succeeded, failed or track)`);
    }
    const done = await this.save(taskId, { ...patch, resolution }, ["unknown"]);
    if (!done)
      throw new ResolveError(`Task "${taskId}" changed while resolving; read it again`);
    if (input.outcome === "track" && this.mode === "worker") {
      this.acquireSlot(taskId, this.poolKey(rec.capabilityId, rec.scenario, rec.scope));
      this.schedulePoll(taskId, 0);
    } else if (input.outcome === "succeeded" || input.outcome === "failed") {
      await this.notifyTerminal(done, "resolve");
    }
    return toPublic(done);
  }
  /** 说明卡：`inputSchema` 就是校验用的那份（场景下已合并为扁平 Schema，没有 allOf/if/then）。地址不存在返回 undefined。 */
  describe(address) {
    const { id, scenario } = parseAddress(address);
    const def = this.caps.get(id);
    if (!def)
      return void 0;
    if (def.scenarios ? !scenario || !def.scenarios[scenario] : scenario !== void 0)
      return void 0;
    const pr = project(def, scenario);
    const sc = scenario ? def.scenarios[scenario] : void 0;
    return {
      id,
      address: addressOf(id, scenario),
      scenario,
      version: capabilityVersion(def),
      description: def.description,
      summary: sc?.summary,
      when: sc?.when,
      inputSchema: strictify(pr.schema),
      fixed: pr.fixed,
      checks: pr.checks,
      example: sc?.example ? clone(sc.example) : void 0,
      outputSchema: def.output,
      status: def.status,
      tags: [...def.tags ?? []],
      rules: normalizeRules(def).filter((r) => !r.scenarios || scenario !== void 0 && r.scenarios.includes(scenario)),
      errors: clone((def.errors ?? []).filter((r) => !r.scenarios || scenario !== void 0 && r.scenarios.includes(scenario))),
      verified: def.verified ? clone(def.verified) : void 0,
      extensions: clone({ ...extensionsOf(def), ...sc ? extensionsOf(sc) : {} }),
      portable: !this.hooks.has(id)
    };
  }
  /** 全部可调用的地址（有场景的能力每个场景一张卡）。 */
  listCapabilities() {
    const out = [];
    for (const def of this.caps.values()) {
      for (const sc of scenarioNames(def)) {
        const card = this.describe(addressOf(def.id, sc));
        if (card)
          out.push(card);
      }
    }
    return out;
  }
  async get(taskId) {
    const rec = await this.store.get(taskId);
    return rec ? toPublic(rec) : void 0;
  }
  async list(filter = {}) {
    const r = await this.store.list(filter);
    return { items: r.items.map(toPublic), nextCursor: r.nextCursor };
  }
  /** 等任务到终态或超时。超时不抛错，返回最新状态（调用方自行检查 status）。 */
  async wait(taskId, opts = {}) {
    const cur = await this.get(taskId);
    if (!cur || isTerminal(cur.status))
      return cur;
    return new Promise((resolve2) => {
      let timer;
      const done = (t) => {
        if (timer)
          clearTimeout(timer);
        this.off("update", onUpdate);
        resolve2(t);
      };
      const onUpdate = (t) => {
        if (t.id === taskId && isTerminal(t.status))
          done(t);
      };
      this.on("update", onUpdate);
      if (opts.timeoutMs !== void 0)
        timer = setTimeout(() => void this.get(taskId).then(done), opts.timeoutMs);
      void this.get(taskId).then((t) => t && isTerminal(t.status) && done(t));
    });
  }
  async cancel(taskId) {
    let rec = await this.store.get(taskId);
    if (!rec)
      return void 0;
    if (isTerminal(rec.status))
      return toPublic(rec);
    if (rec.status === "pending") {
      this.queue = this.queue.filter((q) => q.id !== taskId);
      this.controllers.get(taskId)?.abort();
      const done2 = await this.finish(taskId, "cancelled", { remoteCancelled: false }, ["pending"]);
      if (done2)
        return toPublic(done2);
      rec = await this.store.get(taskId);
      if (!rec || isTerminal(rec.status))
        return rec ? toPublic(rec) : void 0;
    }
    this.controllers.get(taskId)?.abort();
    const t = this.timers.get(taskId);
    if (t)
      clearTimeout(t);
    this.timers.delete(taskId);
    const remoteCancelled = await this.sendRemoteCancel(rec);
    const done = await this.finish(taskId, "cancelled", { remoteCancelled }, ["running"]);
    return done ? toPublic(done) : this.get(taskId);
  }
  /**
   * 无状态按需懒轮询（给 `GET /v1/tasks/:id` 或外部调度器调用）：
   * - 任务不存在返回 `undefined`；已终态或非 `running` 直接返回最新状态；
   * - 未到 `nextPollAt`（且未超 `deadlineAt`、未设 `force: true`）直接返回缓存状态（防刷保护）；
   * - 到达轮询时间后通过存储原子 CAS 抢占租约，保证多实例并发查询时仅 1 个实例访问上游，终态自动执行 `artifactHooks`。
   */
  async pollOnce(taskId, opts = {}) {
    if (this.stopped || !this.started)
      throw new Error("Executor is not running");
    const { task } = await this.pollTask(taskId, { force: opts.force, leaseMs: opts.leaseMs, fromWorker: false });
    return task;
  }
  /**
   * 无状态兜底巡检（给定时触发器 / Cron 调用）：
   * 1. 批量拉取到期 `running` 任务并调用 `pollOnce` 推进（转存资产 / 标记终态 / 处理超时）；
   * 2. 检查因无状态实例在提交途中崩溃而超时的 `pending(submitting=true)` 任务：非幂等一律转 `unknown`，绝不自动重发；
   * 3. 可选清理超过 `retentionMs` 的历史终态记录（不删 `unknown`）。
   */
  async sweepDueTasks(opts = {}) {
    if (this.stopped || !this.started)
      throw new Error("Executor is not running");
    const now = this.now();
    const limit = Math.min(Math.max(opts.limit ?? 50, 1), 500);
    const due = this.store.listDue ? await this.store.listDue(now, limit) : (await this.store.listByStatuses(["running"])).filter((r) => r.nextPollAt === void 0 || r.nextPollAt <= now).slice(0, limit);
    let polled = 0;
    const finished2 = [];
    for (const rec of due) {
      if (this.stopped)
        break;
      const r = await this.pollTask(rec.id, { leaseMs: opts.leaseMs, fromWorker: false });
      if (r.polled)
        polled++;
      if (r.polled && r.task && isTerminal(r.task.status))
        finished2.push(r.task);
    }
    const markedUnknown = [];
    for (const rec of await this.store.listByStatuses(["pending"])) {
      if (this.stopped)
        break;
      if (!rec.submitting)
        continue;
      if (rec.deadlineAt === void 0 || now < rec.deadlineAt)
        continue;
      if (resolvePolicy(rec.capabilitySnapshot).idempotent) {
        await this.save(rec.id, { submitting: false }, { onlyIfStatusIn: ["pending"], onlyIfSubmitting: true });
      } else {
        const unk = await this.save(rec.id, {
          status: "unknown",
          submitting: false,
          nextPollAt: void 0,
          finishedAt: now,
          error: mkErr("OUTCOME_UNKNOWN", "Submit did not finish before deadline while in flight; the upstream may have accepted it. Not resent.", "unknown")
        }, { onlyIfStatusIn: ["pending"], onlyIfSubmitting: true });
        if (unk)
          markedUnknown.push(toPublic(unk));
      }
    }
    const deleted = opts.runRetention ? await this.store.deleteFinishedBefore(now - this.retentionMs) : 0;
    return { checked: due.length, polled, finished: finished2, markedUnknown, deleted };
  }
  // ───────────────────────── 入参处理 ─────────────────────────
  /**
   * 同步静态部分（注册时校验示例也用它）：补默认值 → Schema 校验 → 内置检查。不含钩子，不合入 fixed。
   * 优先级：调用方 > 部署层覆盖 > intentMap > Schema default（Ajv useDefaults 在校验时补）。
   */
  prepareStatic(def, scenario, params) {
    let raw;
    try {
      raw = params === void 0 ? {} : clone(params);
    } catch {
      return { ok: false, raw: null, error: mkErr("VALIDATION", "params is not JSON-serializable", false) };
    }
    if (!isPlainObject(raw))
      return { ok: false, raw, error: mkErr("VALIDATION", "params must be an object", false) };
    const pr = project(def, scenario);
    const visible = new Set(visibleFields(def, scenario));
    const only = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => visible.has(k) && !(k in pr.fixed)));
    const input = clone(raw);
    const overrides = [scenario ? this.defaults[addressOf(def.id, scenario)] : void 0, this.defaults[def.id]];
    for (const o of overrides)
      if (o)
        fillMissing(input, only(o));
    for (const [field2, table] of Object.entries(def.intentMap ?? {})) {
      const v = input[field2];
      const patch = v === void 0 ? void 0 : table[String(v)];
      if (patch)
        fillMissing(input, only(patch));
    }
    const { validateInput } = compile(def, scenario);
    if (!validateInput(input)) {
      const issues = explainInputErrors(validateInput.errors, def, scenario);
      return { ok: false, raw, error: mkErr("VALIDATION", issues.map((i) => i.message).join("; "), false, { details: issues }) };
    }
    const checkIssues = runChecks(pr.checks, input);
    if (checkIssues.length) {
      return { ok: false, raw, error: mkErr("VALIDATION", checkIssues.join("; "), false, { details: checkIssues.map((message) => ({ path: "", keyword: "check", message })) }) };
    }
    return { ok: true, input };
  }
  /** 完整流水线：静态校验 → 代码钩子（如有） → 合入场景 fixed */
  async prepareInput(def, scenario, params) {
    const r = this.prepareStatic(def, scenario, params);
    if (!r.ok)
      return r;
    const hook = this.hooks.get(def.id)?.validate;
    if (hook) {
      try {
        const issues = await hook.run(clone(r.input), { scenario });
        if (Array.isArray(issues) && issues.length) {
          return { ok: false, raw: params, error: mkErr("VALIDATION", issues.join("; "), false, { details: issues.map((message) => ({ path: "", keyword: "hook", message })) }) };
        }
      } catch (e) {
        return { ok: false, raw: params, error: mkErr("CONFIG", `validate hook threw: ${e.message}`, false) };
      }
    }
    return { ok: true, input: { ...r.input, ...clone(project(def, scenario).fixed) } };
  }
  // ───────────────────────── 调度 ─────────────────────────
  poolKey(capabilityId, scenario, scope) {
    if (!this.concurrencyKey)
      return capabilityId;
    return this.concurrencyKey({
      capabilityId,
      ...scenario !== void 0 ? { scenario } : {},
      ...scope !== void 0 ? { scope: clone(scope) } : {}
    });
  }
  resolveSubmitBucketKey(def, rec, pol) {
    if (this.submitRateLimitKey) {
      return this.submitRateLimitKey({
        capabilityId: rec.capabilityId,
        ...rec.scenario !== void 0 ? { scenario: rec.scenario } : {},
        driver: execOf(def).driver,
        ...rec.scope !== void 0 ? { scope: clone(rec.scope) } : {},
        ...pol.submitRateLimitKey !== void 0 ? { policyKey: pol.submitRateLimitKey } : {}
      });
    }
    return pol.submitRateLimitKey ?? rec.capabilityId;
  }
  /**
   * 按限流桶为 submit 预约放行时间片（原子计算 `nextSlotAt` 避免并发竞态）：
   * 仅节流 `submit`，不影响提交后的并发 `poll`；等待期间响应 `signal` 中止；
   * 若等待期间同桶其他任务收到上游 429 并推高了 `cooldownUntil`，醒来后自动顺延。
   */
  async waitSubmitPace(bucketKey, minIntervalMs, signal) {
    if (signal.aborted)
      return false;
    let bucket = this.submitBuckets.get(bucketKey);
    if (!bucket) {
      bucket = { nextSlotAt: 0, cooldownUntil: 0 };
      this.submitBuckets.set(bucketKey, bucket);
    }
    while (!signal.aborted) {
      const now = this.now();
      const scheduledAt = Math.max(now, bucket.nextSlotAt, bucket.cooldownUntil);
      bucket.nextSlotAt = scheduledAt + minIntervalMs;
      const waitMs = scheduledAt - now;
      if (waitMs > 0) {
        await sleep(waitMs, signal);
        if (signal.aborted)
          return false;
      }
      if (this.now() >= bucket.cooldownUntil)
        return true;
    }
    return false;
  }
  bumpSubmitBucketCooldown(bucketKey, retryAfterMs) {
    const until = this.now() + retryAfterMs;
    const bucket = this.submitBuckets.get(bucketKey) ?? { nextSlotAt: 0, cooldownUntil: 0 };
    if (until > bucket.cooldownUntil)
      bucket.cooldownUntil = until;
    if (until > bucket.nextSlotAt)
      bucket.nextSlotAt = until;
    this.submitBuckets.set(bucketKey, bucket);
  }
  enqueue(rec) {
    this.queue.push({
      id: rec.id,
      poolKey: this.poolKey(rec.capabilityId, rec.scenario, rec.scope),
      limit: resolvePolicy(rec.capabilitySnapshot).concurrency ?? Infinity
    });
  }
  acquireSlot(id, poolKey) {
    this.slotOf.set(id, poolKey);
    this.activeBy.set(poolKey, (this.activeBy.get(poolKey) ?? 0) + 1);
  }
  releaseSlot(id) {
    const key = this.slotOf.get(id);
    if (key === void 0)
      return;
    this.slotOf.delete(id);
    this.activeBy.set(key, Math.max(0, (this.activeBy.get(key) ?? 1) - 1));
  }
  dispatch() {
    if (this.stopped || this.mode !== "worker")
      return;
    for (let i = 0; i < this.queue.length; ) {
      if (this.slotOf.size >= this.maxConcurrency)
        break;
      const q = this.queue[i];
      if ((this.activeBy.get(q.poolKey) ?? 0) >= q.limit) {
        i++;
        continue;
      }
      this.queue.splice(i, 1);
      this.acquireSlot(q.id, q.poolKey);
      void this.runTask(q.id).catch((e) => {
        this.log({ level: "error", msg: "runTask crashed", taskId: q.id, error: String(e) });
        void this.finish(q.id, "failed", { error: mkErr("CONFIG", `Internal error: ${String(e)}`, "unknown") });
      });
    }
  }
  backoffMs(pol, attempt) {
    return Math.min(pol.retryMaxMs, pol.retryBaseMs * 2 ** (attempt - 1)) * (0.5 + this.random() * 0.5);
  }
  // ───────────────────────── 提交阶段 ─────────────────────────
  async runTask(id, runOpts = {}) {
    const first = await this.store.get(id);
    if (!first || first.status !== "pending") {
      this.cleanup(id);
      return;
    }
    const def = first.capabilitySnapshot;
    const pol = resolvePolicy(def);
    const ctrl = new AbortController();
    this.controllers.set(id, ctrl);
    const startedAt = first.startedAt ?? this.now();
    const deadlineAt = first.deadlineAt ?? startedAt + pol.deadlineMs;
    for (let attempt = 1; ; attempt++) {
      if (this.stopped || ctrl.signal.aborted)
        return;
      const claimOpts = runOpts.atomicClaim && attempt === 1 ? { onlyIfStatusIn: ["pending"], onlyIfSubmitting: false } : { onlyIfStatusIn: ["pending"] };
      const rec = await this.save(id, { submitting: true, submitAttempts: first.submitAttempts + attempt, startedAt, deadlineAt }, claimOpts);
      if (!rec) {
        this.controllers.delete(id);
        return;
      }
      const out = await this.attemptSubmit(rec, def, pol, deadlineAt, ctrl.signal);
      if (this.stopped || ctrl.signal.aborted || out.kind === "aborted") {
        this.controllers.delete(id);
        return;
      }
      switch (out.kind) {
        case "accepted":
          await this.onAccepted(rec, def, out.reply, out.used);
          return;
        case "fatal":
          await this.finish(id, "failed", { error: out.error });
          return;
        case "rejected": {
          const delay = out.retryAfterMs ?? this.backoffMs(pol, attempt);
          if (out.retry && attempt < pol.maxSubmitAttempts && this.now() + delay < deadlineAt) {
            await this.save(id, { submitting: false }, ["pending"]);
            await sleep(delay, ctrl.signal);
            continue;
          }
          const withDefaults = { ...out.error, retryable: out.error.code === "RATE_LIMIT" || out.error.code === "NETWORK" || out.error.code === "UPSTREAM_ERROR" };
          await this.finish(id, "failed", { error: out.match ? annotate(withDefaults, def.errors, out.match) : withDefaults, debug: out.debug });
          return;
        }
        case "ambiguous": {
          const delay = this.backoffMs(pol, attempt);
          if (pol.idempotent && attempt < pol.maxSubmitAttempts && this.now() + delay < deadlineAt) {
            await sleep(delay, ctrl.signal);
            continue;
          }
          await this.finish(id, "unknown", { error: out.match ? annotate(out.error, def.errors, out.match) : out.error, debug: out.debug });
          return;
        }
      }
    }
  }
  /** 按声明解析某能力的静态部署配置：capabilityConfig > config > default；allowMissingDynamic=true 时跳过缺失必填检查（交由 configProvider 运行时解析） */
  resolveConfig(def, allowMissingDynamic = false) {
    const values = {};
    const problems = [];
    for (const [name, decl] of Object.entries(def.config ?? {})) {
      const raw = this.capabilityConfig[def.id]?.[name] ?? this.config[name] ?? decl.default;
      if (raw === void 0) {
        if (!allowMissingDynamic && (decl.required ?? decl.default === void 0)) {
          problems.push(`config "${name}" is required but was not provided (pass it in ExecutorOptions.config / capabilityConfig, or declare a default)${decl.description ? ` \u2014 ${decl.description}` : ""}`);
        }
        continue;
      }
      const r = coerceConfig(decl, raw);
      if (r.ok)
        values[name] = r.value;
      else
        problems.push(`config "${name}": ${r.error}`);
    }
    return { values, problems };
  }
  /** 运行时解析单个配置项：configProvider > capabilityConfig > config > Schema default，均经过声明强校验 */
  async resolveConfigValue(def, name, rctx) {
    const decl = def.config?.[name];
    if (!decl)
      return void 0;
    const provided = this.configProvider ? await this.configProvider(name, rctx) : void 0;
    const raw = provided ?? this.capabilityConfig[def.id]?.[name] ?? this.config[name] ?? decl.default;
    if (raw === void 0)
      return void 0;
    const r = coerceConfig(decl, raw);
    if (!r.ok)
      throw new TemplateError(`Invalid config "${name}": ${r.error}`);
    return r.value;
  }
  async resolveConfigMap(def, rctx) {
    const out = {};
    for (const name of Object.keys(def.config ?? {})) {
      const v = await this.resolveConfigValue(def, name, rctx);
      if (v !== void 0)
        out[name] = v;
    }
    return out;
  }
  makeResolveCtx(rec, phase) {
    return {
      taskId: rec.id,
      capabilityId: rec.capabilityId,
      ...rec.scenario !== void 0 ? { scenario: rec.scenario } : {},
      ...rec.scope !== void 0 ? { scope: clone(rec.scope) } : {},
      phase
    };
  }
  makeCtx(vars, def, rctx) {
    const used = /* @__PURE__ */ new Set();
    const cfgCache = /* @__PURE__ */ new Map();
    return {
      used,
      ctx: {
        vars,
        config: async (name) => {
          if (cfgCache.has(name))
            return cfgCache.get(name);
          const v = await this.resolveConfigValue(def, name, rctx);
          cfgCache.set(name, v);
          return v;
        },
        secret: async (name) => {
          const v = await this.secrets(name, rctx);
          if (v === void 0)
            throw new SecretNotFoundError(name, def.secrets?.[name]?.description);
          used.add(v);
          return v;
        }
      }
    };
  }
  async artifactCtx(rec, def, signal) {
    const rctx = this.makeResolveCtx(rec, "artifact");
    const values = await this.resolveConfigMap(def, rctx);
    return {
      taskId: rec.id,
      capabilityId: rec.capabilityId,
      ...rec.scenario !== void 0 ? { scenario: rec.scenario } : {},
      ...rec.scope !== void 0 ? { scope: clone(rec.scope) } : {},
      driver: execOf(def).driver,
      config: Object.freeze({ ...values }),
      ...signal ? { signal } : {}
    };
  }
  async attemptSubmit(rec, def, pol, deadlineAt, signal) {
    let input = rec.input;
    if (this.artifacts.resolveInput) {
      try {
        input = await this.artifacts.resolveInput(clone(rec.input), await this.artifactCtx(rec, def, signal));
      } catch (e) {
        return { kind: "fatal", error: mkErr("ARTIFACT_ERROR", `resolveInput failed: ${e.message}`, false) };
      }
    }
    const rctx = this.makeResolveCtx(rec, "submit");
    const { ctx, used } = this.makeCtx({ input, taskId: rec.id }, def, rctx);
    const driver = this.driverOf(def);
    const paceIntervalMs = pol.minSubmitIntervalMs;
    const bucketKey = paceIntervalMs && paceIntervalMs > 0 ? this.resolveSubmitBucketKey(def, rec, pol) : void 0;
    if (bucketKey && paceIntervalMs && paceIntervalMs > 0) {
      const ok = await this.waitSubmitPace(bucketKey, paceIntervalMs, signal);
      if (!ok)
        return { kind: "aborted" };
    }
    const timeoutMs = Math.max(1, Math.min(pol.submitTimeoutMs, deadlineAt - this.now()));
    const t0 = this.now();
    let r;
    try {
      r = await driver.submit(execOf(def), this.driverCtx(rec, pol, ctx, used, signal, timeoutMs));
    } catch (e) {
      if (e instanceof TemplateError || e instanceof SecretNotFoundError) {
        const err = mkErr("CONFIG", e.message, false);
        await this.notifyAttempt({
          phase: "submit",
          taskId: rec.id,
          capabilityId: rec.capabilityId,
          ...rec.scenario !== void 0 ? { scenario: rec.scenario } : {},
          ...rec.scope !== void 0 ? { scope: clone(rec.scope) } : {},
          attempt: Math.max(1, rec.submitAttempts),
          durationMs: Math.max(0, this.now() - t0),
          outcome: "fatal",
          error: err
        });
        return { kind: "fatal", error: err };
      }
      throw e;
    }
    const durationMs = Math.max(0, this.now() - t0);
    await this.notifyAttempt({
      phase: "submit",
      taskId: rec.id,
      capabilityId: rec.capabilityId,
      ...rec.scenario !== void 0 ? { scenario: rec.scenario } : {},
      ...rec.scope !== void 0 ? { scope: clone(rec.scope) } : {},
      attempt: Math.max(1, rec.submitAttempts),
      durationMs,
      outcome: signal.aborted ? "aborted" : r.kind,
      ...r.kind === "accepted" && r.reply.status !== void 0 ? { httpStatus: r.reply.status } : (r.kind === "rejected" || r.kind === "ambiguous") && r.reply?.status !== void 0 ? { httpStatus: r.reply.status } : {},
      ...r.kind === "rejected" || r.kind === "ambiguous" || r.kind === "fatal" ? { error: r.error } : {},
      ...r.kind === "rejected" && r.retryAfterMs !== void 0 ? { retryAfterMs: r.retryAfterMs } : {}
    });
    if (signal.aborted || r.kind === "aborted")
      return { kind: "aborted" };
    if (r.kind === "accepted")
      return { kind: "accepted", reply: r.reply, used };
    if (r.kind === "fatal")
      return r;
    const debug = r.reply ? debugSnapshot(r.reply, (x) => redact(x, used)) : void 0;
    const match = r.reply ? { scenario: rec.scenario, status: r.reply.status, text: redact(r.reply.text, used), json: r.reply.json } : void 0;
    if (r.kind === "rejected") {
      if (bucketKey && r.retryAfterMs && r.retryAfterMs > 0) {
        this.bumpSubmitBucketCooldown(bucketKey, r.retryAfterMs);
      }
      return { kind: "rejected", retry: r.retry, retryAfterMs: r.retryAfterMs, error: r.error, debug, match };
    }
    return { kind: "ambiguous", error: r.error, debug, match };
  }
  driverOf(def) {
    const name = execOf(def).driver;
    const d = this.drivers.get(name);
    if (!d)
      throw new TemplateError(`Execution driver "${name}" is not registered in this executor`);
    return d;
  }
  driverCtx(rec, pol, template, used, signal, timeoutMs) {
    return {
      taskId: rec.id,
      capabilityId: rec.capabilityId,
      scenario: rec.scenario,
      ...rec.scope !== void 0 ? { scope: clone(rec.scope) } : {},
      policy: pol,
      template,
      signal,
      timeoutMs,
      now: this.now,
      redact: (x) => redact(x, used)
    };
  }
  pollTiming(def) {
    const t = this.drivers.get(execOf(def).driver)?.pollTiming?.(execOf(def)) ?? {};
    return {
      intervalMs: t.intervalMs ?? DEFAULT_POLL_TIMING.intervalMs,
      backoff: t.backoff ?? DEFAULT_POLL_TIMING.backoff,
      maxIntervalMs: t.maxIntervalMs ?? DEFAULT_POLL_TIMING.maxIntervalMs
    };
  }
  async onAccepted(rec, def, reply, used) {
    const debug = debugSnapshot(reply, (s) => redact(s, used));
    if (def.completion.mode === "sync") {
      await this.completeWithBody(rec, def, reply.json ?? reply.text, debug, used);
      return;
    }
    const raw = extract(reply.json, def.completion.remoteId);
    if (raw === void 0 || raw === null || raw === "") {
      await this.finish(rec.id, "unknown", {
        debug,
        error: mkErr("OUTCOME_UNKNOWN", `Upstream accepted the request but no remote id was found at ${def.completion.remoteId}; cannot track it.`, true)
      });
      return;
    }
    const remoteId = String(raw);
    const poll = this.pollTiming(def);
    const saved = await this.save(rec.id, { status: "running", submitting: false, remoteId, debug, nextPollAt: this.now() + poll.intervalMs }, ["pending"]);
    if (!saved) {
      await this.sendRemoteCancel({ ...rec, remoteId });
      return;
    }
    this.controllers.delete(rec.id);
    if (this.mode === "worker") {
      if (!this.slotOf.has(rec.id))
        this.acquireSlot(rec.id, this.poolKey(rec.capabilityId, rec.scenario, rec.scope));
      this.schedulePoll(rec.id, poll.intervalMs);
    }
  }
  // ───────────────────────── 轮询阶段 ─────────────────────────
  schedulePoll(id, delayMs) {
    if (this.stopped || this.mode !== "worker")
      return;
    const old = this.timers.get(id);
    if (old)
      clearTimeout(old);
    this.timers.set(id, setTimeout(() => {
      this.timers.delete(id);
      void this.pollTask(id, { fromWorker: true }).catch((e) => {
        this.log({ level: "error", msg: "pollOnce crashed", taskId: id, error: String(e) });
        void this.finish(id, "failed", { error: mkErr("CONFIG", `Internal error: ${String(e)}`, true) }, ["running"]);
      });
    }, Math.max(0, delayMs)));
  }
  pollDelay(def, pollCount) {
    const p = this.pollTiming(def);
    const base = Math.min(p.maxIntervalMs, p.intervalMs * p.backoff ** pollCount);
    return Math.max(1, Math.round(base * (0.9 + this.random() * 0.2)));
  }
  async pollTask(id, opts) {
    if (this.stopped)
      return { task: void 0, polled: false };
    let rec = await this.store.get(id);
    if (!rec) {
      this.cleanup(id);
      return { task: void 0, polled: false };
    }
    if (rec.status !== "running") {
      this.cleanup(id);
      return { task: toPublic(rec), polled: false };
    }
    const def = rec.capabilitySnapshot;
    const pol = resolvePolicy(def);
    const now = this.now();
    const pastDeadline = rec.deadlineAt !== void 0 && now >= rec.deadlineAt;
    if (!opts.fromWorker) {
      if (!opts.force && !pastDeadline && rec.nextPollAt !== void 0 && now < rec.nextPollAt) {
        return { task: toPublic(rec), polled: false };
      }
      const leaseMs = Math.max(100, opts.leaseMs ?? Math.max(pol.pollTimeoutMs + 5e3, 3e4));
      const claimLte = opts.force ? void 0 : pastDeadline ? rec.nextPollAt ?? now : now;
      const leaseUntil = Math.max(now, rec.nextPollAt ?? now) + leaseMs;
      const claimed = await this.store.update(id, { nextPollAt: leaseUntil, updatedAt: now }, {
        onlyIfStatusIn: ["running"],
        ...claimLte !== void 0 ? { onlyIfNextPollAtLte: claimLte } : {}
      });
      if (!claimed) {
        const latest = await this.store.get(id);
        return { task: latest ? toPublic(latest) : void 0, polled: false };
      }
      rec = claimed;
    }
    let ctrl = this.controllers.get(id);
    if (!ctrl)
      this.controllers.set(id, ctrl = new AbortController());
    const signal = ctrl.signal;
    const resultOf = async (known) => {
      if (opts.fromWorker || this.stopped)
        return { task: void 0, polled: true };
      return { task: known ? toPublic(known) : await this.get(id), polled: true };
    };
    try {
      if (rec.deadlineAt !== void 0 && this.now() >= rec.deadlineAt) {
        const remoteCancelled = await this.sendRemoteCancel(rec);
        const done = await this.finish(id, "failed", {
          remoteCancelled,
          error: mkErr("TIMEOUT", `Deadline of ${pol.deadlineMs}ms exceeded while the remote task was still running`, true, { retryable: true })
        }, ["running"]);
        return resultOf(done);
      }
      const rctx = this.makeResolveCtx(rec, "poll");
      const { ctx, used } = this.makeCtx({ input: rec.input, taskId: rec.id, remoteId: rec.remoteId }, def, rctx);
      const driver = this.driverOf(def);
      if (!driver.poll) {
        const done = await this.finish(id, "failed", { error: mkErr("CONFIG", `Execution driver "${driver.name}" cannot poll`, true) }, ["running"]);
        return resultOf(done);
      }
      const t0 = this.now();
      let pr;
      try {
        pr = await driver.poll(execOf(def), this.driverCtx(rec, pol, ctx, used, signal, pol.pollTimeoutMs));
      } catch (e) {
        if (this.stopped || signal.aborted)
          return { task: void 0, polled: false };
        const err = mkErr("CONFIG", e.message, true);
        await this.notifyAttempt({
          phase: "poll",
          taskId: rec.id,
          capabilityId: rec.capabilityId,
          ...rec.scenario !== void 0 ? { scenario: rec.scenario } : {},
          ...rec.scope !== void 0 ? { scope: clone(rec.scope) } : {},
          attempt: rec.pollCount + 1,
          durationMs: Math.max(0, this.now() - t0),
          outcome: "fatal",
          error: err
        });
        const done = await this.finish(id, "failed", { error: err }, ["running"]);
        return resultOf(done);
      }
      await this.notifyAttempt({
        phase: "poll",
        taskId: rec.id,
        capabilityId: rec.capabilityId,
        ...rec.scenario !== void 0 ? { scenario: rec.scenario } : {},
        ...rec.scope !== void 0 ? { scope: clone(rec.scope) } : {},
        attempt: rec.pollCount + 1,
        durationMs: Math.max(0, this.now() - t0),
        outcome: this.stopped || signal.aborted ? "aborted" : pr.kind,
        ...pr.kind === "reply" && pr.reply.status !== void 0 ? { httpStatus: pr.reply.status } : (pr.kind === "transient" || pr.kind === "fatal") && pr.reply?.status !== void 0 ? { httpStatus: pr.reply.status } : {},
        ...pr.kind === "transient" || pr.kind === "fatal" ? { error: pr.error } : {},
        ...pr.kind === "transient" && pr.retryAfterMs !== void 0 ? { retryAfterMs: pr.retryAfterMs } : {}
      });
      if (this.stopped || signal.aborted || pr.kind === "aborted") {
        return { task: void 0, polled: false };
      }
      const ann = (e, reply) => reply ? annotate(e, def.errors, { scenario: rec.scenario, status: reply.status, text: redact(reply.text, used), json: reply.json }) : e;
      if (pr.kind === "transient") {
        await this.pollFailure(rec, pol, ann(pr.error, pr.reply), pr.retryAfterMs, pr.reply ? debugSnapshot(pr.reply, (x) => redact(x, used)) : void 0);
        return resultOf();
      }
      if (pr.kind === "fatal") {
        const done = await this.finish(id, "failed", { ...pr.reply ? { debug: debugSnapshot(pr.reply, (x) => redact(x, used)) } : {}, error: ann(pr.error, pr.reply) }, ["running"]);
        return resultOf(done);
      }
      const res = pr.reply;
      const s = res.status;
      const debug = debugSnapshot(res, (x) => redact(x, used));
      if (res.json === void 0) {
        await this.pollFailure(rec, pol, mkErr("RESULT_INVALID", "Poll response is not JSON", true), void 0, debug);
        return resultOf();
      }
      const st = def.completion.status;
      const rawStatus = extract(res.json, st.path);
      if (rawStatus === void 0 || rawStatus === null) {
        await this.pollFailure(rec, pol, mkErr("RESULT_INVALID", `No status found at ${st.path}`, true), void 0, debug);
        return resultOf();
      }
      const mapped = st.map[String(rawStatus)] ?? st.default;
      if (!mapped) {
        const done = await this.finish(id, "failed", {
          debug,
          error: mkErr("RESULT_INVALID", `Unmapped remote status "${String(rawStatus)}" (add it to completion.status.map or set a default)`, true)
        }, ["running"]);
        return resultOf(done);
      }
      if (mapped === "running") {
        let progress = rec.progress;
        if (def.completion.progress) {
          const p = Number(extract(res.json, def.completion.progress));
          if (Number.isFinite(p))
            progress = Math.min(1, Math.max(0, p));
        }
        const count3 = rec.pollCount + 1;
        const delay = this.pollDelay(def, count3);
        const updated = await this.save(id, { pollCount: count3, pollFailures: 0, progress, debug, nextPollAt: this.now() + delay }, ["running"]);
        if (this.mode === "worker")
          this.schedulePoll(id, delay);
        return resultOf(updated);
      } else if (mapped === "succeeded") {
        await this.completeWithBody(rec, def, res.json, debug, used);
        return resultOf();
      } else if (mapped === "unknown") {
        const msg = def.completion.error ? extract(res.json, def.completion.error) : void 0;
        const done = await this.finish(id, "unknown", {
          debug,
          error: annotate(mkErr("OUTCOME_UNKNOWN", msg !== void 0 ? String(msg) : `Remote task reported unknown status "${String(rawStatus)}"`, "unknown"), def.errors, { scenario: rec.scenario, status: s, text: redact(res.text, used), json: res.json })
        }, ["running"]);
        return resultOf(done);
      } else {
        const msg = def.completion.error ? extract(res.json, def.completion.error) : void 0;
        const done = await this.finish(id, "failed", {
          debug,
          error: annotate(mkErr("REMOTE_TASK_FAILED", msg !== void 0 ? String(msg) : "Remote task reported failure", true), def.errors, {
            scenario: rec.scenario,
            status: s,
            text: redact(res.text, used),
            json: res.json
          })
        }, ["running"]);
        return resultOf(done);
      }
    } finally {
      if (!opts.fromWorker)
        this.controllers.delete(id);
    }
  }
  async pollFailure(rec, pol, error, retryAfterMs, debug) {
    const failures = rec.pollFailures + 1;
    if (failures >= pol.maxPollFailures) {
      await this.finish(rec.id, "failed", {
        debug,
        error: { ...error, message: `Polling failed ${failures} times in a row: ${error.message}` }
      }, ["running"]);
      return;
    }
    const delay = Math.max(retryAfterMs ?? 0, this.pollDelay(rec.capabilitySnapshot, rec.pollCount + failures));
    await this.save(rec.id, { pollFailures: failures, nextPollAt: this.now() + delay, ...debug !== void 0 ? { debug } : {} }, ["running"]);
    if (this.mode === "worker")
      this.schedulePoll(rec.id, delay);
  }
  // ───────────────────────── 结果 / 取消 / 状态写入 ─────────────────────────
  async completeWithBody(rec, def, body, debug, used) {
    const from = ["pending", "running"];
    const spec = def.completion.result;
    let result;
    if (typeof spec === "string")
      result = extract(body, spec);
    else if (isPlainObject(spec)) {
      const out = {};
      for (const [k, v] of Object.entries(spec)) {
        if (typeof v === "string") {
          const x = extract(body, v);
          if (x !== void 0)
            out[k] = x;
        } else
          out[k] = clone(v.const);
      }
      result = Object.keys(out).length ? out : void 0;
    } else
      result = body;
    if (result === void 0) {
      await this.finish(rec.id, "failed", {
        debug,
        error: mkErr("RESULT_INVALID", `No result found at ${typeof spec === "string" ? spec : "any of the completion.result mapped paths"}`, true)
      }, from);
      return;
    }
    const rh = this.hooks.get(def.id)?.result;
    if (rh) {
      try {
        result = await rh.run(result, { body, input: rec.input, scenario: rec.scenario, taskId: rec.id });
      } catch (e) {
        await this.finish(rec.id, "failed", { debug, error: mkErr("RESULT_INVALID", `result hook threw: ${e.message}`, true) }, from);
        return;
      }
      if (result === void 0) {
        await this.finish(rec.id, "failed", { debug, error: mkErr("RESULT_INVALID", "result hook returned undefined", true) }, from);
        return;
      }
    }
    result = redactDeep(result, used);
    if (this.artifacts.materializeOutput) {
      try {
        result = await this.artifacts.materializeOutput(result, await this.artifactCtx(rec, def, this.controllers.get(rec.id)?.signal));
      } catch (e) {
        await this.finish(rec.id, "failed", {
          debug,
          error: mkErr("ARTIFACT_ERROR", `materializeOutput failed: ${e.message}`, true)
        }, from);
        return;
      }
    }
    const { validateOutput } = compile(def, rec.scenario);
    if (validateOutput && !validateOutput(result)) {
      await this.finish(rec.id, "failed", {
        debug,
        error: mkErr("RESULT_INVALID", `Result does not match output schema: ${formatAjvErrors(validateOutput.errors)}`, true, { details: validateOutput.errors })
      }, from);
      return;
    }
    await this.finish(rec.id, "succeeded", { result, progress: 1, debug }, from);
  }
  /** 尽力而为的远端取消；返回远端是否确认接受 */
  async sendRemoteCancel(rec) {
    const def = rec.capabilitySnapshot;
    const exec = execOf(def);
    const driver = this.drivers.get(execOf(def).driver);
    if (!driver?.cancel || !driver.supportsCancel(exec) || !rec.remoteId)
      return false;
    try {
      const pol = resolvePolicy(def);
      const rctx = this.makeResolveCtx(rec, "cancel");
      const { ctx, used } = this.makeCtx({ input: rec.input, taskId: rec.id, remoteId: rec.remoteId }, def, rctx);
      return await driver.cancel(exec, this.driverCtx(rec, pol, ctx, used, new AbortController().signal, pol.cancelTimeoutMs));
    } catch (e) {
      this.log({ level: "warn", msg: "remote cancel failed", taskId: rec.id, error: String(e) });
      return false;
    }
  }
  async save(id, patch, cond) {
    const opts = Array.isArray(cond) ? { onlyIfStatusIn: cond } : cond;
    const rec = await this.store.update(id, { ...patch, updatedAt: this.now() }, opts);
    if (rec)
      this.emitUpdate(rec);
    return rec;
  }
  async finish(id, status, patch = {}, from = ["pending", "running"]) {
    const rec = await this.save(id, { ...patch, status, submitting: false, nextPollAt: void 0, finishedAt: this.now() }, from);
    if (rec) {
      this.cleanup(id);
      await this.notifyTerminal(rec, status === "cancelled" ? "cancel" : "finish");
    }
    return rec;
  }
  async notifyAttempt(ctx) {
    if (!this.lifecycleHooks.onAttemptResult)
      return;
    try {
      await this.lifecycleHooks.onAttemptResult(ctx);
    } catch (e) {
      this.log({ level: "warn", msg: "onAttemptResult hook threw", taskId: ctx.taskId, error: String(e) });
    }
  }
  async notifyTerminal(rec, reason) {
    if (!this.lifecycleHooks.afterTerminal)
      return;
    try {
      await this.lifecycleHooks.afterTerminal({ task: toPublic(rec), reason });
    } catch (e) {
      this.log({ level: "warn", msg: "afterTerminal hook threw", taskId: rec.id, error: String(e) });
    }
  }
  cleanup(id) {
    const t = this.timers.get(id);
    if (t)
      clearTimeout(t);
    this.timers.delete(id);
    this.controllers.delete(id);
    this.releaseSlot(id);
    this.dispatch();
  }
  emitUpdate(rec) {
    try {
      this.emit("update", toPublic(rec));
    } catch (e) {
      this.log({ level: "error", msg: "update listener threw", taskId: rec.id, error: String(e) });
    }
  }
};
async function createExecutor(opts, capabilities2 = []) {
  const ex = new Executor(opts);
  for (const c of capabilities2)
    ex.register(c);
  await ex.start();
  return ex;
}

// node_modules/@miragari/aigc-capabilities/dist/capabilities/_shared/ark.js
var ARK_BASE_URL = "https://ark.cn-beijing.volces.com/api/v3";
var BASE_URL_PATTERN = "^https?://[^\\s?#]*[^/\\s?#]$";
var ARK_ERRORS_DOC = "https://ark.volcengine.com/region:cn-beijing/docs/error-codes";

// node_modules/@miragari/aigc-capabilities/dist/capabilities/image.seedream-5-pro/capability.js
var SEEDREAM_5_PRO_MODEL = "doubao-seedream-5-0-pro-260628";
var IMAGES_PATH = "/images/generations";
var CAPABILITY_ID = "image.seedream-5-pro";
var DOCS = {
  api: "https://ark.volcengine.com/region:cn-beijing/docs/image-generation-api",
  guide: "https://ark.volcengine.com/region:cn-beijing/docs/seedream-5-0-pro",
  errors: ARK_ERRORS_DOC
};
var TEST = "test/seedream-pro.test.ts";
var TIERS = ["1K", "1.5K", "2K"];
var PIXELS = { min: 921600, max: 4624220, ratio: [1 / 16, 16] };
var IMAGE_DOC = "\u53C2\u8003\u56FE\uFF1A\u53EF\u8BBF\u95EE\u7684 URL\uFF0C\u6216 `data:image/<\u5C0F\u5199\u683C\u5F0F>;base64,<data>`\u3002";
var GENERATE_IMAGE_DOC = `${IMAGE_DOC}\u5355\u5F20\u8981\u6C42\uFF1A\u683C\u5F0F jpeg/png/webp/bmp/tiff/gif/heic/heif\uFF0C\u5BBD\u9AD8\u6BD4 1/16\u201316\uFF0C\u5BBD\u548C\u9AD8\u90FD >14px\uFF0C\u226430MB\uFF0C\u603B\u50CF\u7D20 196\u201336M\uFF086000\xD76000\uFF09\u3002`;
var images = (max, doc) => ({
  type: ["string", "array"],
  minLength: 1,
  items: { type: "string", minLength: 1 },
  minItems: 1,
  maxItems: max,
  description: doc
});
var SIZE_GENERATE = {
  type: "string",
  pattern: "^(1K|1\\.5K|2K|[1-9][0-9]{1,4}x[1-9][0-9]{1,4})$",
  description: "\u8F93\u51FA\u5C3A\u5BF8\uFF0C\u4E24\u79CD\u5199\u6CD5\u4E0D\u53EF\u6DF7\u7528\uFF1A\u6863\u4F4D `1K` / `1.5K` / `2K`\uFF08\u63A8\u8350\uFF0C\u7F3A\u7701 2K\uFF1B\u5728 prompt \u91CC\u63CF\u8FF0\u5BBD\u9AD8\u6BD4\u6216\u7528\u9014\uFF0C\u7531\u6A21\u578B\u51B3\u5B9A\u5177\u4F53\u5BBD\u9AD8\uFF09\uFF0C\u6216 `\u5BBDx\u9AD8` \u50CF\u7D20\uFF08\u603B\u50CF\u7D20 1280x720\u2013\u7EA6 4.62M\uFF0C\u5BBD\u9AD8\u6BD4 1/16\u201316\uFF09\u30025.0 pro \u6CA1\u6709 4K\u3002"
};
var PROMPT_DOC = "\u63D0\u793A\u8BCD\u3002\u4E2D\u6587\u5EFA\u8BAE\u4E0D\u8D85\u8FC7 300 \u5B57\uFF0C\u82F1\u6587\u5EFA\u8BAE\u4E0D\u8D85\u8FC7 600 \u8BCD\uFF1B\u652F\u6301\u4E2D\u82F1\u6587\u53CA\u591A\u79CD\u5176\u4ED6\u8BED\u8A00\u3002";
var seedream5Pro = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: CAPABILITY_ID,
  version: "3",
  status: "stable",
  tags: ["image", "seedream", "volcengine"],
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE\u706B\u5C71\u65B9\u821F\u5B9E\u6D4B\u901A\u8FC7\uFF1Agenerate \u6587\u751F\u56FE\uFF081K png\uFF0C\u7EA6 9s\uFF09\u3001\u56FE\u751F\u56FE\uFF081K jpeg\uFF0C\u7EA6 51s\uFF09\u3001rgba \u56FE\u751F\u900F\u660E\uFF081K png/transparent\uFF0C\u7EA6 64s\uFF09\u3001layers \u56FE\u5C42\u62C6\u5206\uFF08size=auto\uFF0C\u5E95\u56FE + 3 \u900F\u660E\u56FE\u5C42\uFF0C\u7EA6 37s\uFF09\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4 sequential_image_generation \u88AB\u4E0A\u6E38 400 \u62D2\u7EDD\u3001\u4E0D\u53EF\u4E0B\u8F7D\u53C2\u8003\u56FE\u8FD4\u56DE InvalidParameter + Error while downloading\u3002\u672A\u5B9E\u6D4B\uFF1A\u591A\u56FE\u878D\u5408\uFF082\u201310 \u5F20\uFF09\u3001\u5BBDx\u9AD8\u50CF\u7D20\u5199\u6CD5\u3001response_format=b64_json\u3001watermark=true\u3002",
    evidence: [
      "capabilities/image.seedream-5-pro/fixtures/text2image.json",
      "capabilities/image.seedream-5-pro/fixtures/rgba.json",
      "capabilities/image.seedream-5-pro/fixtures/layers.json",
      "capabilities/image.seedream-5-pro/fixtures/error-invalid-image.json",
      TEST
    ]
  },
  description: "Seedream 5.0 pro\uFF08\u706B\u5C71\u65B9\u821F\uFF0C\u76F4\u8FDE\u5B98\u65B9\u63A5\u53E3\uFF09\uFF1A\u6587\u751F\u56FE\u3001\u56FE\u751F\u56FE\u3001\u591A\u56FE\uFF08\u6700\u591A 10 \u5F20\uFF09\u878D\u5408\u3001\u56FE\u5C42\u62C6\u5206\uFF081 \u5F20\u5E95\u56FE + \u6700\u591A 16 \u4E2A\u900F\u660E\u56FE\u5C42\uFF09\u3001\u56FE\u751F\u900F\u660E RGBA\u3002\u4EA4\u4E92\u7F16\u8F91\uFF08\u5728\u56FE\u4E0A\u6807\u6CE8\uFF0C\u6216\u5728 prompt \u91CC\u7528\u5750\u6807 / \u6846\u9009\u63CF\u8FF0\u4F4D\u7F6E\uFF09\u4E0D\u9700\u8981\u989D\u5916\u5B57\u6BB5\u3002\u540C\u6B65\u8FD4\u56DE\uFF1B\u56FE\u7247\u94FE\u63A5 24 \u5C0F\u65F6\u6709\u6548\uFF0C\u8BF7\u53CA\u65F6\u8F6C\u5B58\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: ARK_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "\u65B9\u821F API \u7684 base URL\uFF08\u542B /api/v3\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF09\u3002\u8D70\u7F51\u5173\u6216\u5176\u4ED6\u5730\u57DF\u65F6\u8986\u76D6\u3002"
    }
  },
  secrets: {
    ARK_API_KEY: { description: "\u706B\u5C71\u65B9\u821F API Key\uFF1A\u65B9\u821F\u63A7\u5236\u53F0 \u2192 API Key \u7BA1\u7406\u3002\u8D26\u53F7\u9700\u5148\u5728\u5F00\u901A\u7BA1\u7406\u91CC\u5F00\u901A Seedream 5.0 pro\u3002" }
  },
  // ───────────────────────── 各场景共有的字段 ─────────────────────────
  input: {
    type: "object",
    properties: {
      optimize_prompt_options: {
        type: "object",
        description: "\u63D0\u793A\u8BCD\u4F18\u5316\u914D\u7F6E\u3002",
        properties: {
          mode: { type: "string", enum: ["standard", "fast"], description: "standard\uFF08\u7F3A\u7701\uFF09\uFF1A\u8D28\u91CF\u66F4\u9AD8\u3001\u8017\u65F6\u8F83\u957F\uFF1Bfast\uFF1A\u66F4\u5FEB\uFF0C\u6548\u679C\u7565\u4F4E\u3002" }
        }
      },
      response_format: {
        type: "string",
        enum: ["url", "b64_json"],
        description: "url\uFF08\u7F3A\u7701\uFF09\uFF1A24 \u5C0F\u65F6\u6709\u6548\u7684\u4E0B\u8F7D\u94FE\u63A5\uFF0C\u8BF7\u53CA\u65F6\u8F6C\u5B58\uFF1Bb64_json\uFF1A\u76F4\u63A5\u8FD4\u56DE Base64\uFF0C\u54CD\u5E94\u4F53\u4F1A\u5F88\u5927\u3002"
      },
      watermark: {
        type: "boolean",
        default: false,
        description: "\u662F\u5426\u5728\u53F3\u4E0B\u89D2\u52A0\u201CAI \u751F\u6210\u201D\u6C34\u5370\u3002\u5B98\u65B9\u7F3A\u7701\u4E3A true\uFF0C\u672C\u5B9A\u4E49\u7F3A\u7701 false\u3002"
      },
      safety_identifier: {
        type: "string",
        pattern: "^[\\x21-\\x7E]{1,64}$",
        description: "\u7EC8\u7AEF\u7528\u6237\u7684\u56FA\u5B9A\u552F\u4E00\u6807\u8BC6\uFF08\u226464 \u4E2A\u53EF\u89C1 ASCII \u5B57\u7B26\uFF09\uFF0C\u7528\u4E8E\u5E73\u53F0\u5B89\u5168\u68C0\u6D4B\u3002\u5EFA\u8BAE\u4F20\u7528\u6237 ID \u7684\u54C8\u5E0C\uFF0C\u4E0D\u8981\u4F20\u660E\u6587\u9690\u79C1\u3002\u63A5\u53E3\u4F1A\u539F\u6837\u56DE\u4F20\u3002"
      }
    }
  },
  // ───────────────────────── 场景 ─────────────────────────
  scenarios: {
    generate: {
      summary: "\u56FE\u7247\u751F\u6210\uFF1A\u6587\u751F\u56FE\u3001\u5355\u56FE\u751F\u56FE\u3001\u591A\u56FE\uFF08\u6700\u591A 10 \u5F20\uFF09\u878D\u5408\u3002",
      when: "\u8981\u51ED\u6587\u5B57\u751F\u6210\u65B0\u56FE\uFF0C\u6216\u4EE5 1\u201310 \u5F20\u53C2\u8003\u56FE\u4E3A\u4F9D\u636E\u91CD\u7ED8 / \u878D\u5408 / \u6539\u98CE\u683C\u65F6\u7528\u3002\u8981\u628A\u4E00\u5F20\u56FE\u62C6\u6210\u56FE\u5C42\u7528 layers\uFF1B\u8981\u900F\u660E\u80CC\u666F\u7684\u8F93\u51FA\u7528 rgba\u3002",
      input: {
        required: ["prompt"],
        properties: {
          prompt: { type: "string", minLength: 1, description: `${PROMPT_DOC}\uFF08\u5FC5\u586B\uFF09` },
          image: images(10, `${GENERATE_IMAGE_DOC}\u6700\u591A 10 \u5F20\uFF1B\u4E0D\u4F20\u5373\u6587\u751F\u56FE\u3002`),
          size: SIZE_GENERATE,
          output_format: { type: "string", enum: ["png", "jpeg"], description: "\u8F93\u51FA\u683C\u5F0F\uFF0C\u7F3A\u7701 jpeg\u3002" }
        }
      },
      checks: [{ kind: "pixelArea", field: "size", ...PIXELS }],
      example: { prompt: "\u4E00\u53EA\u6234\u7740\u7EA2\u8272\u56F4\u5DFE\u7684\u6A58\u732B\u5750\u5728\u96EA\u5730\u91CC\uFF0C\u7535\u5F71\u611F\u5149\u7EBF", size: "2K" }
    },
    layers: {
      summary: "\u56FE\u5C42\u62C6\u5206\uFF1A\u628A\u4E00\u5F20\u56FE\u62C6\u6210 1 \u5F20\u5E95\u56FE + \u591A\u4E2A\u5E26\u900F\u660E\u901A\u9053\u7684 PNG \u56FE\u5C42\uFF08\u6700\u591A 16 \u5C42\uFF09\u3002",
      when: "\u8981\u628A\u4E00\u5F20\u73B0\u6210\u7684\u56FE\u5206\u89E3\u6210\u53EF\u5355\u72EC\u7F16\u8F91\u7684\u5143\u7D20\uFF08\u4E3B\u4F53\u3001\u6587\u5B57\u3001\u80CC\u666F\u2026\uFF09\u65F6\u7528\u3002\u9700\u8981\u6070\u597D 1 \u5F20\u8F93\u5165\u56FE\uFF1B\u4E0D\u662F\u751F\u6210\u65B0\u56FE\u3002",
      fixed: { layer_decomposition: true },
      input: {
        required: ["image"],
        properties: {
          prompt: {
            type: "string",
            minLength: 1,
            description: `\u8BF4\u660E\u8981\u62C6\u51FA\u54EA\u4E9B\u5143\u7D20\uFF08\u53EF\u9009\uFF0C\u53EF\u7528 <bbox>x1 y1 x2 y2</bbox> \u6307\u5B9A\u4F4D\u7F6E\uFF09\u3002\u4E0D\u4F20\u5219\u81EA\u52A8\u8BC6\u522B\u5E76\u62C6\u5206\u6240\u6709\u4E3B\u8981\u5143\u7D20\u3002${PROMPT_DOC}`
          },
          image: images(1, `${IMAGE_DOC}\u5FC5\u987B\u6070\u597D 1 \u5F20\u3002\u683C\u5F0F png/jpeg\uFF0C\u5BBD\u9AD8\u6BD4 1/16\u201316\uFF0C\u226430MB\uFF0C\u603B\u50CF\u7D20 512\xD7512\u20136000\xD76000\u3002`),
          size: {
            type: "string",
            enum: [...TIERS, "auto"],
            description: "\u53EA\u80FD\u7528\u6863\u4F4D\uFF1A`1K` / `1.5K` / `2K` \u6216 `auto`\uFF08\u7F3A\u7701\uFF09\u3002\u5E95\u56FE\u6309\u8BE5\u6863\u4F4D\u8F93\u51FA\u5E76\u4FDD\u6301\u539F\u56FE\u5BBD\u9AD8\u6BD4\uFF1B\u56FE\u5C42\u63A5\u8FD1\u8BE5\u6863\u4F4D\uFF0C\u5404\u81EA\u4FDD\u6301\u5728\u539F\u56FE\u4E2D\u7684\u5BBD\u9AD8\u6BD4\u3002auto\uFF1A\u539F\u5C3A\u5BF8\u5728 1280x720\u2013\u7EA6 4.62M \u4E4B\u95F4\u6309\u539F\u5C3A\u5BF8\u8F93\u51FA\uFF0C\u66F4\u5C0F\u6309 1K\uFF0C\u66F4\u5927\u6309 2K\u3002"
          },
          output_format: { type: "string", enum: ["png", "jpeg"], description: "\u53EA\u63A7\u5236\u5E95\u56FE\u7684\u683C\u5F0F\uFF08\u7F3A\u7701 jpeg\uFF09\uFF1B\u56FE\u5C42\u6052\u4E3A png\u3002" }
        }
      },
      example: { image: "https://example.com/poster.png", prompt: "\u628A\u6807\u9898\u6587\u5B57\u3001\u4EBA\u7269\u548C\u80CC\u666F\u5206\u6210\u72EC\u7ACB\u56FE\u5C42", size: "auto" }
    },
    rgba: {
      summary: "\u56FE\u751F\u900F\u660E\uFF1A\u4EE5 1 \u5F20\u5E26\u900F\u660E\u901A\u9053\u7684\u56FE\u4E3A\u8F93\u5165\uFF0C\u8F93\u51FA\u5E26\u900F\u660E\u901A\u9053\u7684 PNG\uFF08RGBA\uFF09\u3002",
      when: "\u8981\u5F97\u5230\u900F\u660E\u80CC\u666F\u7684\u56FE\uFF08\u8D34\u7EB8\u3001\u56FE\u6807\u3001\u62A0\u597D\u7684\u7D20\u6750\uFF09\u65F6\u7528\u30025.0 pro \u4E0D\u652F\u6301\u7EAF\u6587\u751F RGBA\uFF1A\u5FC5\u987B\u7ED9\u6070\u597D 1 \u5F20\u672C\u8EAB\u5E26\u900F\u660E\u901A\u9053\u7684\u53C2\u8003\u56FE\u3002",
      fixed: { background: "transparent" },
      input: {
        required: ["prompt", "image"],
        properties: {
          prompt: { type: "string", minLength: 1, description: `${PROMPT_DOC}\uFF08\u5FC5\u586B\uFF09` },
          image: images(1, `${GENERATE_IMAGE_DOC}\u5FC5\u987B\u6070\u597D 1 \u5F20\uFF0C\u4E14\u56FE\u7247\u672C\u8EAB\u5FC5\u987B\u5E26\u900F\u660E\u901A\u9053\uFF08SDK \u65E0\u6CD5\u68C0\u67E5\uFF0C\u7531\u4E0A\u6E38\u6821\u9A8C\uFF09\u3002`),
          size: SIZE_GENERATE,
          output_format: { type: "string", enum: ["png"], description: "\u53EA\u80FD\u662F png\uFF08\u900F\u660E\u8F93\u51FA\u4E0D\u80FD\u7528 jpeg\uFF09\u3002\u53EF\u4EE5\u4E0D\u4F20\u3002" }
        }
      },
      checks: [{ kind: "pixelArea", field: "size", ...PIXELS }],
      example: { prompt: "\u628A\u8FD9\u4E2A\u56FE\u6807\u6539\u6210\u5E26\u9AD8\u5149\u7684\u73BB\u7483\u8D28\u611F\uFF0C\u4FDD\u6301\u900F\u660E\u80CC\u666F", image: "https://example.com/icon-rgba.png", size: "1K" }
    }
  },
  // ───────────────────────── 规则（证据为官方文档与本仓库测试） ─────────────────────────
  rules: [
    {
      text: "\u56FE\u7247\u751F\u6210\u3001\u56FE\u5C42\u62C6\u5206\uFF08layer_decomposition=true\uFF09\u3001\u56FE\u751F\u900F\u660E\uFF08background=transparent\uFF09\u5B57\u6BB5\u89C4\u5219\u5404\u4E0D\u76F8\u540C\uFF1A\u56FE\u5C42\u62C6\u5206\u4E0D\u80FD\u4F20 background\uFF08\u5B98\u65B9\uFF1A\u4F20\u5165\u5C06\u62A5\u9519\uFF09\uFF0C\u56FE\u751F\u900F\u660E\u53EA\u80FD 1 \u5F20\u56FE\u3001\u53EA\u80FD png\u3002\u6240\u4EE5\u62C6\u6210\u4E09\u4E2A\u573A\u666F\uFF0C\u5F00\u5173\u7531 SDK \u56FA\u5B9A\u4F20\u5165\uFF0C\u8C03\u7528\u65B9\u4E0D\u80FD\u81EA\u5DF1\u5E26\u3002",
      enforcedBy: "sdk",
      evidence: [DOCS.api, TEST]
    },
    {
      text: "\u56FE\u7247\u751F\u6210\u6700\u591A 10 \u5F20\u53C2\u8003\u56FE\uFF1Bsize \u7528\u6863\u4F4D 1K / 1.5K / 2K\uFF0C\u6216 \u5BBDx\u9AD8\uFF08\u603B\u50CF\u7D20 921600\u20134624220\u3001\u5BBD\u9AD8\u6BD4 1/16\u201316\uFF09\uFF0C\u4E24\u79CD\u5199\u6CD5\u4E0D\u53EF\u6DF7\u7528\u30025.0 pro \u6CA1\u6709 4K\uFF0C\u56FE\u7247\u751F\u6210\u4E5F\u6CA1\u6709 auto\u3002",
      scenarios: ["generate", "rgba"],
      fields: ["image", "size"],
      enforcedBy: "sdk",
      evidence: [DOCS.api, TEST]
    },
    {
      text: "\u56FE\u5C42\u62C6\u5206\u5FC5\u987B\u6070\u597D 1 \u5F20\u8F93\u5165\u56FE\uFF08\u4F20\u591A\u5F20\u62A5\u9519\uFF09\uFF1Bsize \u53EA\u80FD\u662F\u6863\u4F4D 1K / 1.5K / 2K \u6216 auto\uFF08\u7F3A\u7701 auto\uFF09\uFF0C\u4E0D\u80FD\u5199 \u5BBDx\u9AD8\u3002",
      scenarios: ["layers"],
      fields: ["image", "size"],
      enforcedBy: "sdk",
      evidence: [DOCS.api, TEST]
    },
    {
      text: "\u56FE\u5C42\u62C6\u5206\u7684\u8F93\u5165\u56FE\u53EA\u80FD\u662F png / jpeg\uFF0C\u603B\u50CF\u7D20 512\xD7512\u20136000\xD76000\uFF1BSDK \u4E0D\u8BFB\u53D6\u56FE\u7247\u5185\u5BB9\uFF0C\u53EA\u6709\u4E0A\u6E38\u4F1A\u62E6\u3002",
      scenarios: ["layers"],
      fields: ["image"],
      enforcedBy: "upstream",
      evidence: [DOCS.api]
    },
    {
      text: "\u56FE\u5C42\u62C6\u5206\u4EFB\u4E00\u56FE\u5C42\u751F\u6210\u5931\u8D25\uFF0C\u6574\u4E2A\u8BF7\u6C42\u5931\u8D25\uFF08\u4E0D\u652F\u6301\u90E8\u5206\u6210\u529F\uFF09\uFF1B\u63D0\u793A\u8BCD\u8981\u6C42\u7684\u56FE\u5C42\u6570\u8D85\u8FC7\u4E0A\u9650\uFF085.0 pro \u4E3A 16 \u5C42\uFF09\u65F6\uFF0C\u90E8\u5206\u56FE\u5C42\u4FE1\u606F\u53EF\u80FD\u4E22\u5931\u3002",
      scenarios: ["layers"],
      enforcedBy: "upstream",
      evidence: [DOCS.api]
    },
    {
      text: "5.0 pro \u4E0D\u652F\u6301\u6587\u751F RGBA\uFF1A\u56FE\u751F\u900F\u660E\u5FC5\u987B\u6070\u597D 1 \u5F20\u53C2\u8003\u56FE\uFF0C\u4E14\u8FD9\u5F20\u56FE\u672C\u8EAB\u5FC5\u987B\u5E26\u900F\u660E\u901A\u9053\uFF08SDK \u65E0\u6CD5\u68C0\u67E5\u56FE\u7247\u5185\u5BB9\uFF0C\u7531\u4E0A\u6E38\u6821\u9A8C\uFF09\u3002",
      scenarios: ["rgba"],
      fields: ["image"],
      enforcedBy: "upstream",
      evidence: [DOCS.api]
    },
    {
      text: "\u900F\u660E\u8F93\u51FA\u53EA\u80FD\u662F png\uFF1Aoutput_format=jpeg \u4E14 background=transparent \u65F6\u4E0A\u6E38\u62A5\u9519\uFF0C\u6240\u4EE5 rgba \u573A\u666F\u91CC output_format \u53EA\u5141\u8BB8 png\u3002",
      scenarios: ["rgba"],
      fields: ["output_format"],
      enforcedBy: "sdk",
      evidence: [DOCS.api, TEST]
    },
    {
      text: "watermark \u5B98\u65B9\u7F3A\u7701\u4E3A true\uFF08\u53F3\u4E0B\u89D2\u201CAI \u751F\u6210\u201D\u6C34\u5370\uFF09\uFF1B\u672C\u5B9A\u4E49\u7F3A\u7701 false\uFF0C\u8981\u6C34\u5370\u8BF7\u663E\u5F0F\u4F20 true\u3002",
      fields: ["watermark"],
      enforcedBy: "sdk",
      evidence: [DOCS.api, TEST]
    },
    {
      text: "\u7EC4\u56FE\uFF08sequential_image_generation*\uFF09\u3001\u6D41\u5F0F\uFF08stream\uFF09\u4EC5 Seedream 4.0 \u652F\u6301\uFF0Clayer_decomposition_options \u4EC5 Seedream 5.5 \u652F\u6301\uFF1A\u8FD9\u4E9B\u5B57\u6BB5\u4E0D\u5728\u4EFB\u4F55\u573A\u666F\u91CC\uFF0C\u4F20\u4E86\u4F1A\u88AB\u672C\u5730\u62D2\u7EDD\u3002\u672A\u58F0\u660E\u7684\u5176\u4ED6\u5B57\u6BB5\u540C\u6837\u62D2\u7EDD\uFF0C\u907F\u514D\u4E0A\u6E38\u9759\u9ED8\u5FFD\u7565\u540E\u201C\u4EE5\u4E3A\u751F\u6548\u201D\u3002",
      enforcedBy: "sdk",
      evidence: [DOCS.api, TEST]
    }
  ],
  // ───────────────────────── 错误目录（官方错误码；只注释，不改错误码与重试逻辑；第一个命中的生效） ─────────────────────────
  errors: [
    { id: "real-person", match: { contains: "PrivacyInformation" }, hint: "\u8F93\u5165\u56FE\u7247\u53EF\u80FD\u5305\u542B\u771F\u4EBA\uFF0C\u5E73\u53F0\u4E0D\u63A5\u53D7\u3002\u6362\u4E00\u5F20\u4E0D\u542B\u771F\u4EBA\u7684\u56FE\u540E\u518D\u8BD5\u3002", nextAction: "fix_input" },
    { id: "sensitive-content", match: { regex: "SensitiveContentDetected|RiskDetection" }, hint: "\u8F93\u5165\u6216\u751F\u6210\u7684\u5185\u5BB9\u672A\u901A\u8FC7\u5185\u5BB9\u5B89\u5168\u5BA1\u6838\uFF08\u9519\u8BEF\u7801\u91CC\u7684 Input / Output \u6307\u51FA\u662F\u8F93\u5165\u8FD8\u662F\u8F93\u51FA\uFF09\u3002\u4FEE\u6539\u63D0\u793A\u8BCD\u6216\u53C2\u8003\u56FE\u540E\u518D\u8BD5\u3002", nextAction: "fix_input" },
    { id: "invalid-image", match: { regex: "InvalidImageURL|Error while downloading|resource download failed" }, hint: "\u53C2\u8003\u56FE\u65E0\u6CD5\u8BFB\u53D6\uFF1AURL \u4E3A\u7A7A\u3001\u65E0\u6CD5\u8BBF\u95EE\uFF0C\u6216 Base64 \u683C\u5F0F\u4E0D\u5BF9\uFF08\u5E94\u4E3A data:image/<\u5C0F\u5199\u683C\u5F0F>;base64,\u2026\uFF09\u3002", nextAction: "fix_input" },
    { id: "model-not-open", match: { contains: "ModelNotOpen" }, hint: "\u5F53\u524D\u8D26\u53F7\u8FD8\u6CA1\u5F00\u901A Seedream 5.0 pro\uFF1A\u5230\u65B9\u821F\u63A7\u5236\u53F0\u7684\u5F00\u901A\u7BA1\u7406\u91CC\u5F00\u901A\u540E\u518D\u8BD5\u3002", nextAction: "ask_user", retryable: false },
    { id: "model-not-found", match: { contains: "InvalidEndpointOrModel" }, hint: "\u6A21\u578B\u4E0D\u5B58\u5728\u6216\u5F53\u524D\u8D26\u53F7\u65E0\u6743\u8BBF\u95EE\uFF1A\u68C0\u67E5 ARK_API_KEY \u6240\u5C5E\u8D26\u53F7\u4E0E\u5730\u57DF\uFF0C\u4EE5\u53CA BASE_URL \u662F\u5426\u6307\u5411\u6B63\u786E\u7684\u5730\u57DF\u3002", nextAction: "ask_user", retryable: false },
    { id: "account-overdue", match: { contains: "AccountOverdueError" }, hint: "\u8D26\u53F7\u6B20\u8D39\uFF0C\u5230\u706B\u5C71\u5F15\u64CE\u8D39\u7528\u4E2D\u5FC3\u5145\u503C\u540E\u518D\u8BD5\u3002", nextAction: "ask_user", retryable: false },
    { id: "free-quota-exhausted", match: { status: 429, contains: "QuotaExceeded" }, hint: "\u514D\u8D39\u989D\u5EA6\u6216\u8D26\u6237\u989D\u5EA6\u5DF2\u7528\u5B8C\uFF0C\u7A0D\u540E\u91CD\u8BD5\u4E5F\u4E0D\u4F1A\u6210\u529F\uFF1A\u5230\u65B9\u821F\u63A7\u5236\u53F0\u5F00\u901A\u4ED8\u8D39\u6216\u8D2D\u4E70\u8D44\u6E90\u5305\u3002", nextAction: "ask_user", retryable: false },
    { id: "rate-limited", match: { status: 429 }, hint: "\u89E6\u53D1\u65B9\u821F\u9650\u6D41\uFF08\u5982\u6BCF\u5206\u949F\u51FA\u56FE\u6570 IPM\uFF09\u3002SDK \u5DF2\u6309 Retry-After \u9000\u907F\uFF0C\u4ECD\u5931\u8D25\u8BF7\u7A0D\u540E\u518D\u8BD5\u6216\u7533\u8BF7\u63D0\u9AD8\u914D\u989D\u3002", nextAction: "wait" },
    { id: "auth", match: { status: [401, 403] }, hint: "API Key \u65E0\u6548\u6216\u6CA1\u6709\u6743\u9650\uFF1A\u68C0\u67E5 ARK_API_KEY\u3002", nextAction: "ask_user" },
    { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u4E0A\u6E38\u53EF\u80FD\u5DF2\u7ECF\u51FA\u56FE\u5E76\u8BA1\u8D39\u3002\u4E0D\u8981\u91CD\u65B0\u63D0\u4EA4\uFF1B\u5148\u5230\u65B9\u821F\u63A7\u5236\u53F0\u6838\u5BF9\u7528\u91CF\uFF0C\u518D\u7528 resolve() \u7ED9\u8FD9\u4E2A\u4EFB\u52A1\u4E00\u4E2A\u7ED3\u8BBA\u3002" }
  ],
  "x-billing": {
    paid: true,
    unit: "image",
    notes: ["\u6309\u6210\u529F\u751F\u6210\u7684\u56FE\u7247\u5F20\u6570\u8BA1\u8D39", "usage.output_tokens = \u03A3(\u5BBD\xD7\u9AD8)/256", "\u56FE\u5C42\u62C6\u5206\uFF1A\u5E95\u56FE\u548C\u6BCF\u4E2A\u56FE\u5C42\u90FD\u8BA1\u5165 generated_images\uFF0C\u4EE5\u8FD4\u56DE\u7684 usage \u4E3A\u51C6"]
  },
  "x-model": SEEDREAM_5_PRO_MODEL,
  // ───────────────────────── 响应（非流式） ─────────────────────────
  output: imageOutput,
  // ───────────────────────── 执行方式 ─────────────────────────
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: `{{config.BASE_URL}}${IMAGES_PATH}`,
      headers: { Authorization: "Bearer {{secret.ARK_API_KEY}}" },
      // 显式列出请求体：模型 ID 由定义固定；没传的可选字段不出现在请求里
      body: {
        model: SEEDREAM_5_PRO_MODEL,
        prompt: "{{input.prompt?}}",
        image: "{{input.image?}}",
        size: "{{input.size?}}",
        layer_decomposition: "{{input.layer_decomposition?}}",
        background: "{{input.background?}}",
        output_format: "{{input.output_format?}}",
        optimize_prompt_options: "{{input.optimize_prompt_options?}}",
        response_format: "{{input.response_format?}}",
        watermark: "{{input.watermark?}}",
        safety_identifier: "{{input.safety_identifier?}}"
      }
    }
  },
  completion: {
    mode: "sync"
    // 结果取整个响应体：图层拆分要用到 data[] 的全部字段，usage 留作对账
  },
  policy: {
    // 按张计费、没有幂等键：结果不明一律 unknown，不重发
    idempotent: false,
    // 同步接口：图生图、图生透明可能要 1 分钟左右，图层拆分最多 17 张图
    submitTimeoutMs: 18e4,
    deadlineMs: 2e5,
    // 仅在 429 与“确定没发出去”时重试
    maxSubmitAttempts: 3
  }
});

// node_modules/@miragari/aigc-capabilities/dist/capabilities/image.seedream-5-5/capability.js
var SEEDREAM_5_5_MODEL = "doubao-seedream-5-5-261028";
var DOC_API = "https://ark.volcengine.com/region:cn-beijing/docs/image-generation-api";
var TEST2 = "test/seedream-5-5.test.ts";
var TIERS2 = ["1K", "1.5K", "2K", "4K"];
var PIXELS2 = { min: 921600, max: 16777216, ratio: [1 / 16, 16] };
var images2 = (max, doc) => ({
  type: ["string", "array"],
  minLength: 1,
  items: { type: "string", minLength: 1 },
  minItems: 1,
  maxItems: max,
  description: doc
});
var seedream55 = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: "image.seedream-5-5",
  version: "2",
  status: "stable",
  tags: ["image", "seedream", "volcengine"],
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE\u706B\u5C71\u65B9\u821F\u5B9E\u6D4B\u901A\u8FC7\uFF1Agenerate \u6587\u751F\u56FE\uFF081K png\uFF0C1248x832\uFF0C\u7EA6 12.9s\uFF0Coutput_tokens=4056\uFF09\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4\u4E0D\u53EF\u8BBF\u95EE\u53C2\u8003\u56FE URL \u8FD4\u56DE InvalidParameter + Error while downloading\u3002\u672A\u5B9E\u6D4B\uFF1A\u56FE\u751F\u56FE/\u591A\u56FE\u878D\u5408\u3001layers\uFF08\u542B layer_decomposition_options\uFF09\u3001rgba \u4E0E 4K\u3002",
    evidence: [
      "capabilities/image.seedream-5-5/fixtures/text2image.json",
      TEST2
    ]
  },
  description: "Seedream 5.5\uFF08\u706B\u5C71\u65B9\u821F\uFF0C\u76F4\u8FDE\u5B98\u65B9\u63A5\u53E3\uFF0C\u6700\u65B0\u65D7\u8230\u751F\u56FE\uFF09\uFF1A\u6587\u751F\u56FE\u3001\u56FE\u751F\u56FE/\u591A\u56FE\uFF08\u226410 \u5F20\uFF09\u878D\u5408\u3001\u56FE\u5C42\u62C6\u5206\uFF08\u652F\u6301 5.5 \u4E13\u5C5E layer_decomposition_options \u7CBE\u7EC6\u63A7\u5236\u6700\u5927\u5C42\u6570\u4E0E\u6587\u5B57\u8BC6\u522B\uFF09\u4E0E\u56FE\u751F\u900F\u660E RGBA\u3002\u540C\u6B65\u8FD4\u56DE\uFF1B\u56FE\u7247\u94FE\u63A5 24 \u5C0F\u65F6\u6709\u6548\uFF0C\u8BF7\u53CA\u65F6\u8F6C\u5B58\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: ARK_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "\u65B9\u821F API \u7684 base URL\uFF08\u542B /api/v3\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF09\u3002\u8D70\u7F51\u5173\u6216\u5176\u4ED6\u5730\u57DF\u65F6\u8986\u76D6\u3002"
    }
  },
  secrets: {
    ARK_API_KEY: { description: "\u706B\u5C71\u65B9\u821F API Key\uFF1A\u65B9\u821F\u63A7\u5236\u53F0 \u2192 API Key \u7BA1\u7406\u3002\u8D26\u53F7\u9700\u5148\u5F00\u901A Seedream 5.5\u3002" }
  },
  input: {
    type: "object",
    properties: {
      optimize_prompt_options: {
        type: "object",
        description: "\u63D0\u793A\u8BCD\u4F18\u5316\u914D\u7F6E\u3002",
        properties: {
          mode: { type: "string", enum: ["standard", "fast"], description: "standard\uFF08\u7F3A\u7701\uFF09\u6216 fast\u3002" }
        }
      },
      response_format: {
        type: "string",
        enum: ["url", "b64_json"],
        description: "url\uFF08\u7F3A\u7701\uFF0C24 \u5C0F\u65F6\u6709\u6548\uFF09\u6216 b64_json\u3002"
      },
      watermark: {
        type: "boolean",
        default: false,
        description: "\u662F\u5426\u5728\u53F3\u4E0B\u89D2\u52A0\u201CAI \u751F\u6210\u201D\u6C34\u5370\uFF0C\u672C\u5B9A\u4E49\u7F3A\u7701 false\u3002"
      },
      safety_identifier: {
        type: "string",
        pattern: "^[\\x21-\\x7E]{1,64}$",
        description: "\u7EC8\u7AEF\u7528\u6237\u56FA\u5B9A\u6807\u8BC6\uFF08\u226464 \u4E2A\u53EF\u89C1 ASCII \u5B57\u7B26\uFF0C\u5EFA\u8BAE\u4F20\u54C8\u5E0C\u503C\uFF09\u3002"
      }
    }
  },
  scenarios: {
    generate: {
      summary: "\u56FE\u7247\u751F\u6210\uFF1A\u6587\u751F\u56FE\u3001\u5355\u56FE\u751F\u56FE\u3001\u591A\u56FE\uFF08\u6700\u591A 10 \u5F20\uFF09\u878D\u5408\u3002",
      when: "\u51ED\u6587\u5B57\u751F\u6210\u65B0\u56FE\u6216\u57FA\u4E8E 1\u201310 \u5F20\u53C2\u8003\u56FE\u91CD\u7ED8/\u878D\u5408\u65F6\u7528\uFF1B\u56FE\u5C42\u62C6\u5206\u7528 layers\uFF0C\u900F\u660E\u80CC\u666F\u8F93\u51FA\u7528 rgba\u3002",
      input: {
        required: ["prompt"],
        properties: {
          prompt: { type: "string", minLength: 1, description: "\u63D0\u793A\u8BCD\uFF08\u5FC5\u586B\uFF09\u3002" },
          image: images2(10, "\u53C2\u8003\u56FE\uFF08\u516C\u7F51 URL \u6216 data URL\uFF09\uFF0C\u6700\u591A 10 \u5F20\uFF1B\u4E0D\u4F20\u5373\u6587\u751F\u56FE\u3002"),
          size: {
            type: "string",
            pattern: "^(1K|1\\.5K|2K|4K|[1-9][0-9]{2,4}x[1-9][0-9]{2,4})$",
            description: "\u8F93\u51FA\u5C3A\u5BF8\uFF1A\u6863\u4F4D 1K / 1.5K / 2K / 4K \u6216 \u5BBDx\u9AD8 \u50CF\u7D20\u3002"
          },
          output_format: { type: "string", enum: ["png", "jpeg"], description: "\u8F93\u51FA\u683C\u5F0F\uFF0C\u7F3A\u7701 jpeg\u3002" }
        }
      },
      checks: [{ kind: "pixelArea", field: "size", ...PIXELS2 }],
      example: { prompt: "\u4E00\u53EA\u6781\u7B80\u98CE\u683C\u7684\u9676\u74F7\u5C0F\u732B\u6446\u4EF6\u653E\u5728\u6728\u684C\u4E0A\uFF0C\u67D4\u548C\u81EA\u7136\u5149", size: "2K" }
    },
    layers: {
      summary: "\u56FE\u5C42\u62C6\u5206\uFF1A\u628A\u4E00\u5F20\u56FE\u62C6\u6210\u5E95\u56FE + \u591A\u4E2A\u900F\u660E PNG \u56FE\u5C42\uFF0C\u652F\u6301 5.5 \u4E13\u5C5E layer_decomposition_options\u3002",
      when: "\u9700\u8981\u628A\u73B0\u6210\u56FE\u7247\u62C6\u6210\u53EF\u7F16\u8F91\u72EC\u7ACB\u56FE\u5C42\uFF0C\u5E76\u6309\u9700\u63A7\u5236\u6700\u5927\u56FE\u5C42\u6570\u6216\u6587\u5B57\u8BC6\u522B\u65F6\u7528\u3002",
      fixed: { layer_decomposition: true },
      input: {
        required: ["image"],
        properties: {
          prompt: { type: "string", minLength: 1, description: "\u53EF\u9009\u62C6\u5206\u5143\u7D20\u8BF4\u660E\u3002" },
          image: images2(1, "\u5FC5\u987B\u6070\u597D 1 \u5F20\u8F93\u5165\u56FE\uFF08png/jpeg\uFF09\u3002"),
          size: { type: "string", enum: [...TIERS2, "auto"], description: "\u6863\u4F4D 1K / 1.5K / 2K / 4K \u6216 auto\uFF08\u7F3A\u7701\uFF09\u3002" },
          output_format: { type: "string", enum: ["png", "jpeg"], description: "\u5E95\u56FE\u683C\u5F0F\uFF0C\u7F3A\u7701 jpeg\uFF1B\u56FE\u5C42\u6052\u4E3A png\u3002" },
          layer_decomposition_options: {
            type: "object",
            additionalProperties: false,
            description: "Seedream 5.5 \u4E13\u5C5E\u56FE\u5C42\u62C6\u5206\u9009\u9879\u3002",
            properties: {
              max_images: { type: "integer", minimum: 2, maximum: 100, description: "\u6700\u5927\u8F93\u51FA\u56FE\u5C42\u603B\u6570\uFF082\u2013100\uFF09\u3002" },
              text_recognition: { type: "boolean", description: "\u662F\u5426\u542F\u7528\u6587\u5B57\u7CBE\u7EC6\u8BC6\u522B\u4E0E\u72EC\u7ACB\u5206\u5C42\u3002" }
            }
          }
        }
      },
      example: {
        image: "https://example.com/poster.png",
        prompt: "\u628A\u6807\u9898\u6587\u5B57\u3001\u4E3B\u4F53\u4EBA\u7269\u548C\u80CC\u666F\u62C6\u6210\u72EC\u7ACB\u56FE\u5C42",
        size: "auto",
        layer_decomposition_options: { max_images: 20, text_recognition: true }
      }
    },
    rgba: {
      summary: "\u56FE\u751F\u900F\u660E\uFF1A\u8F93\u51FA\u5E26\u900F\u660E\u901A\u9053\u7684 PNG\uFF08RGBA\uFF09\u3002",
      when: "\u9700\u8981\u900F\u660E\u80CC\u666F\u7D20\u6750\uFF08\u8D34\u7EB8\u3001\u56FE\u6807\u3001\u62A0\u56FE\u4E3B\u4F53\uFF09\u65F6\u7528\u3002",
      fixed: { background: "transparent" },
      input: {
        required: ["prompt", "image"],
        properties: {
          prompt: { type: "string", minLength: 1, description: "\u63D0\u793A\u8BCD\uFF08\u5FC5\u586B\uFF09\u3002" },
          image: images2(1, "\u5FC5\u987B\u6070\u597D 1 \u5F20\u5E26\u900F\u660E\u901A\u9053\u7684\u8F93\u5165\u56FE\u3002"),
          size: {
            type: "string",
            pattern: "^(1K|1\\.5K|2K|4K|[1-9][0-9]{2,4}x[1-9][0-9]{2,4})$",
            description: "\u8F93\u51FA\u5C3A\u5BF8\u6863\u4F4D\u6216 \u5BBDx\u9AD8 \u50CF\u7D20\u3002"
          },
          output_format: { type: "string", enum: ["png"], description: "\u900F\u660E\u8F93\u51FA\u4EC5\u652F\u6301 png\u3002" }
        }
      },
      checks: [{ kind: "pixelArea", field: "size", ...PIXELS2 }],
      example: { prompt: "\u628A\u8FD9\u4E2A\u7EA2\u8272\u5706\u5F62\u53D8\u6210\u53D1\u5149\u73BB\u7483\u7403\uFF0C\u4FDD\u6301\u900F\u660E\u80CC\u666F", image: "https://example.com/rgba.png", size: "1K" }
    }
  },
  output: imageOutput,
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: `{{config.BASE_URL}}${IMAGES_PATH}`,
      headers: { Authorization: "Bearer {{secret.ARK_API_KEY}}" },
      body: {
        model: SEEDREAM_5_5_MODEL,
        prompt: "{{input.prompt?}}",
        image: "{{input.image?}}",
        size: "{{input.size?}}",
        layer_decomposition: "{{input.layer_decomposition?}}",
        layer_decomposition_options: "{{input.layer_decomposition_options?}}",
        background: "{{input.background?}}",
        output_format: "{{input.output_format?}}",
        optimize_prompt_options: "{{input.optimize_prompt_options?}}",
        response_format: "{{input.response_format?}}",
        watermark: "{{input.watermark?}}",
        safety_identifier: "{{input.safety_identifier?}}"
      }
    }
  },
  completion: { mode: "sync" },
  policy: {
    idempotent: false,
    submitTimeoutMs: 18e4,
    deadlineMs: 2e5,
    maxSubmitAttempts: 3
  },
  rules: [
    {
      text: "Seedream 5.5 \u652F\u6301 layer_decomposition_options\uFF08\u4EC5 layers \u573A\u666F\uFF09\uFF0C\u4E0D\u652F\u6301 4.0 \u7684\u7EC4\u56FE\uFF08sequential_image_generation*\uFF09\u4E0E\u6D41\u5F0F\uFF08stream\uFF09\u3002",
      enforcedBy: "sdk",
      verified: "2026-12-03",
      evidence: [DOC_API, TEST2]
    }
  ],
  errors: [
    { id: "real-person", match: { contains: "PrivacyInformation" }, hint: "\u8F93\u5165\u56FE\u7247\u53EF\u80FD\u5305\u542B\u771F\u4EBA\uFF0C\u5E73\u53F0\u4E0D\u63A5\u53D7\u3002", nextAction: "fix_input" },
    { id: "sensitive-content", match: { regex: "SensitiveContentDetected|RiskDetection" }, hint: "\u8F93\u5165\u6216\u8F93\u51FA\u672A\u901A\u8FC7\u5185\u5BB9\u5B89\u5168\u5BA1\u6838\uFF0C\u8BF7\u4FEE\u6539\u63D0\u793A\u8BCD\u6216\u53C2\u8003\u56FE\u3002", nextAction: "fix_input" },
    { id: "invalid-image", match: { regex: "InvalidImageURL|Error while downloading|resource download failed" }, hint: "\u53C2\u8003\u56FE\u65E0\u6CD5\u4E0B\u8F7D\u6216\u683C\u5F0F\u9519\u8BEF\u3002", nextAction: "fix_input" },
    { id: "model-not-open", match: { contains: "ModelNotOpen" }, hint: "\u5F53\u524D\u8D26\u53F7\u672A\u5F00\u901A Seedream 5.5\uFF0C\u8BF7\u5148\u5230\u65B9\u821F\u63A7\u5236\u53F0\u5F00\u901A\u3002", nextAction: "ask_user", retryable: false },
    { id: "account-overdue", match: { contains: "AccountOverdueError" }, hint: "\u706B\u5C71\u5F15\u64CE\u8D26\u53F7\u6B20\u8D39\uFF0C\u8BF7\u5145\u503C\u540E\u518D\u8BD5\u3002", nextAction: "ask_user", retryable: false },
    { id: "rate-limited", match: { status: 429 }, hint: "\u89E6\u53D1\u65B9\u821F\u9650\u6D41\uFF08IPM\uFF09\u3002SDK \u5DF2\u9000\u907F\u91CD\u8BD5\uFF0C\u4ECD\u5931\u8D25\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", nextAction: "wait" },
    { id: "auth", match: { status: [401, 403] }, hint: "ARK_API_KEY \u65E0\u6548\u6216\u65E0\u6743\u8BBF\u95EE\u3002", nextAction: "ask_user" },
    { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u4E0A\u6E38\u53EF\u80FD\u5DF2\u51FA\u56FE\u5E76\u8BA1\u8D39\uFF0C\u8BF7\u6838\u5BF9\u540E\u518D\u7528 resolve() \u7ED3\u5355\u3002" }
  ],
  "x-billing": {
    paid: true,
    unit: "image",
    notes: ["\u6309\u6210\u529F\u751F\u6210\u7684\u56FE\u7247\u5F20\u6570\u8BA1\u8D39\uFF0Cusage.output_tokens = \u03A3(\u5BBD\xD7\u9AD8)/256"]
  },
  "x-model": SEEDREAM_5_5_MODEL
});

// node_modules/@miragari/aigc-capabilities/dist/capabilities/_shared/seedance-2-5.js
var TASKS_PATH = "/contents/generations/tasks";
var DOCS2 = {
  create: "https://ark.volcengine.com/region:cn-beijing/docs/create-video-generation-task-api",
  get: "https://ark.volcengine.com/region:cn-beijing/docs/get-video-generation-task-api",
  cancel: "https://ark.volcengine.com/region:cn-beijing/docs/cancel-or-delete-video-generation-tasks-api",
  guide: "https://ark.volcengine.com/region:cn-beijing/docs/seedance-2-5",
  errors: ARK_ERRORS_DOC
};
var SEEDANCE_2_5 = {
  id: "video.seedance-2-5",
  model: "doubao-seedance-2-5-260628",
  title: "Seedance 2.5",
  resolutions: ["480p", "720p", "1080p", "4k"],
  maxImages: 30,
  maxVideos: 10,
  maxAudios: 10,
  testFile: "test/seedance.test.ts",
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE\u706B\u5C71\u65B9\u821F\u5B9E\u6D4B\u901A\u8FC7\uFF1Atext \u573A\u666F\uFF08480p\u300116:9\u30014s\u3001generate_audio=false\uFF0C\u7EA6 190s \u5B8C\u6210\uFF0Ccompletion_tokens=38830\uFF09\uFF0C\u8F6E\u8BE2\u8FD4\u56DE\u5B57\u6BB5\u4E0E completion.result \u6620\u5C04\u5B8C\u5168\u4E00\u81F4\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4\u4E0D\u53EF\u4E0B\u8F7D\u53C2\u8003\u56FE\u8FD4\u56DE InvalidParameter + resource download failed\u3002\u672A\u5B9E\u6D4B\uFF1Afirst_frame / first_last_frame / reference / edit / extend\u3001generate_audio=true\u3001720p/1080p/4k\u3001mov \u8F93\u51FA\u3001return_last_frame\u3001cancel\u3002",
    evidence: [
      "capabilities/video.seedance-2-5/fixtures/poll-succeeded.json",
      "capabilities/video.seedance-2-5/fixtures/error-invalid-image.json",
      "test/seedance.test.ts"
    ]
  }
};
var SEEDANCE_2_5_FLASH = {
  id: "video.seedance-2-5-flash",
  model: "doubao-seedance-2-5-flash-261115",
  title: "Seedance 2.5 flash",
  resolutions: ["480p", "720p"],
  maxImages: 10,
  maxVideos: 5,
  maxAudios: 5,
  testFile: "test/seedance.test.ts",
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE\u706B\u5C71\u65B9\u821F\u5B9E\u6D4B\u901A\u8FC7\uFF1Atext \u573A\u666F\uFF08480p\u300116:9\u30014s\u3001generate_audio=false\uFF0C\u7EA6 28s \u5B8C\u6210\uFF0Ccompletion_tokens=38830\uFF09\uFF0C\u8F6E\u8BE2\u8FD4\u56DE\u5B57\u6BB5\u4E0E completion.result \u6620\u5C04\u5B8C\u5168\u4E00\u81F4\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4 resolution=4k \u88AB\u4E0A\u6E38 400 \u62D2\u7EDD\u3002\u672A\u5B9E\u6D4B\uFF1Afirst_frame / first_last_frame / reference / edit / extend\u3001generate_audio=true\u3001720p\u3001mov \u8F93\u51FA\u3001return_last_frame\u3001cancel\u3002",
    evidence: [
      "capabilities/video.seedance-2-5-flash/fixtures/poll-succeeded.json",
      "test/seedance.test.ts"
    ]
  }
};
var mediaRef = (description) => ({
  type: "object",
  additionalProperties: false,
  required: ["url"],
  properties: { url: { type: "string", minLength: 1, description } }
});
var textItem = {
  type: "object",
  additionalProperties: false,
  required: ["type", "text"],
  properties: {
    type: { const: "text" },
    text: {
      type: "string",
      minLength: 1,
      description: "\u63D0\u793A\u8BCD\u3002\u4E2D\u6587\u5EFA\u8BAE\u4E0D\u8D85\u8FC7 500 \u5B57\u3002\u53C2\u8003\u7D20\u6750\u5728\u63D0\u793A\u8BCD\u91CC\u7528 @\u56FE\u72471 / @\u89C6\u98911 / @\u97F3\u98911 \u6309\u5404\u81EA\u5728 content \u91CC\u7684\u987A\u5E8F\u6307\u4EE3\u3002"
    }
  }
};
var imageItem = (roles) => ({
  type: "object",
  additionalProperties: false,
  required: ["type", "image_url", "role"],
  properties: {
    type: { const: "image_url" },
    image_url: mediaRef("\u56FE\u7247\uFF1A\u516C\u7F51 URL\u3001data:image/<\u5C0F\u5199\u683C\u5F0F>;base64,<\u6570\u636E>\uFF0C\u6216\u7D20\u6750 ID asset://<ID>\u3002\u5355\u5F20 < 30 MB\uFF0C\u5BBD\u9AD8 300\u20136000 px\uFF0C\u5BBD\u9AD8\u6BD4 0.4\u20132.5\u3002"),
    role: roles.length === 1 ? { const: roles[0] } : { enum: roles }
  }
});
var videoItem = {
  type: "object",
  additionalProperties: false,
  required: ["type", "video_url", "role"],
  properties: {
    type: { const: "video_url" },
    video_url: mediaRef("\u53C2\u8003\u89C6\u9891\uFF1A\u516C\u7F51 URL \u6216\u7D20\u6750 ID asset://<ID>\uFF08\u4E0D\u652F\u6301 base64\uFF09\u3002mp4/mov\uFF0C\u5355\u4E2A 2\u201330 \u79D2\u3001\u6240\u6709\u89C6\u9891\u5408\u8BA1 \u2264 30 \u79D2\uFF0C\u2264 200 MB\uFF0C24\u201360 fps\u3002"),
    role: { const: "reference_video" }
  }
};
var audioItem = {
  type: "object",
  additionalProperties: false,
  required: ["type", "audio_url", "role"],
  properties: {
    type: { const: "audio_url" },
    audio_url: mediaRef("\u53C2\u8003\u97F3\u9891\uFF1A\u516C\u7F51 URL\u3001data:audio/<\u5C0F\u5199\u683C\u5F0F>;base64,<\u6570\u636E>\uFF0C\u6216\u7D20\u6750 ID asset://<ID>\u3002wav/mp3\uFF0C\u5355\u6BB5 2\u201330 \u79D2\u3001\u5408\u8BA1 \u2264 30 \u79D2\uFF0C\u2264 15 MB\u3002"),
    role: { const: "reference_audio" }
  }
};
var content = (items, minItems, maxItems, description) => ({
  type: "array",
  minItems,
  maxItems,
  items: { anyOf: items },
  description
});
var count = (where, min, max, label2) => ({
  kind: "count",
  field: "content",
  where,
  ...min !== void 0 ? { min } : {},
  ...max !== void 0 ? { max } : {},
  label: label2
});
var RATIOS = ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16", "adaptive"];
var DURATIONS = [-1, ...Array.from({ length: 27 }, (_, i) => i + 4)];
function seedance25(v) {
  const auth = { Authorization: "Bearer {{secret.ARK_API_KEY}}" };
  const referenceItems = [textItem, imageItem(["reference_image"]), videoItem, audioItem];
  const maxReference = 1 + v.maxImages + v.maxVideos + v.maxAudios;
  const referenceLimits = [
    count({ type: "text" }, void 0, 1, "text prompts"),
    count({ role: "reference_image" }, void 0, v.maxImages, "reference images"),
    count({ role: "reference_video" }, void 0, v.maxVideos, "reference videos"),
    count({ role: "reference_audio" }, void 0, v.maxAudios, "reference audios")
  ];
  const ex = (s) => `https://example.com/${s}`;
  return defineCapability({
    $schema: CAPABILITY_SCHEMA_URL,
    schemaVersion: 1,
    id: v.id,
    version: "3",
    status: v.verified ? "stable" : "experimental",
    tags: ["video", "seedance", "volcengine"],
    ...v.verified ? { verified: v.verified } : {},
    description: `${v.title}\uFF08\u706B\u5C71\u65B9\u821F\uFF0C\u76F4\u8FDE\u5B98\u65B9\u63A5\u53E3\uFF09\uFF1A\u6587\u751F\u89C6\u9891\u3001\u9996\u5E27 / \u9996\u5C3E\u5E27\u751F\u89C6\u9891\u3001\u5168\u6A21\u6001\u53C2\u8003\u751F\u89C6\u9891\uFF08\u56FE\u7247 ${v.maxImages} \u5F20 / \u89C6\u9891 ${v.maxVideos} \u4E2A / \u97F3\u9891 ${v.maxAudios} \u6BB5\uFF09\u3001\u89C6\u9891\u7F16\u8F91\u4E0E\u5EF6\u957F\u3002\u8F93\u51FA ${v.resolutions.join(" / ")}\uFF0C4\u201330 \u79D2\uFF0C\u53EF\u5E26\u540C\u6B65\u97F3\u9891\u3002\u5F02\u6B65\u4EFB\u52A1\uFF0C\u901A\u5E38\u6570\u5206\u949F\u5B8C\u6210\uFF1B\u6309 token \u8BA1\u8D39\uFF08\u6709\u6700\u4F4E\u7528\u91CF\uFF09\u3002\u89C6\u9891\u94FE\u63A5 24 \u5C0F\u65F6\u6709\u6548\u3001\u6700\u591A\u4E0B\u8F7D 100 \u6B21\u3002`,
    config: {
      BASE_URL: {
        description: "\u65B9\u821F API \u7684 base URL\uFF08\u542B /api/v3\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF09\u3002\u8D70\u7F51\u5173\u6216\u5176\u4ED6\u5730\u57DF\u65F6\u8986\u76D6\u3002",
        default: ARK_BASE_URL,
        pattern: BASE_URL_PATTERN
      }
    },
    secrets: { ARK_API_KEY: { description: "\u706B\u5C71\u65B9\u821F API Key\uFF1A\u65B9\u821F\u63A7\u5236\u53F0 \u2192 API Key \u7BA1\u7406\u3002\u8D26\u53F7\u9700\u5148\u5F00\u901A\u8BE5\u6A21\u578B\uFF08\u4F59\u989D > 200 \u5143\u6216\u6709\u8D44\u6E90\u5305\uFF09\u3002" } },
    input: {
      type: "object",
      properties: {
        resolution: { type: "string", enum: v.resolutions, description: `\u5206\u8FA8\u7387\uFF0C\u7F3A\u7701 720p\u3002\u53EF\u9009 ${v.resolutions.join(" / ")}\u3002` },
        ratio: { type: "string", enum: RATIOS, description: "\u5BBD\u9AD8\u6BD4\uFF0C\u7F3A\u7701 adaptive\uFF08\u6309\u63D0\u793A\u8BCD\u548C\u7D20\u6750\u81EA\u52A8\u9009\uFF09\u3002" },
        duration: { type: "integer", enum: DURATIONS, description: "\u65F6\u957F\uFF08\u79D2\uFF09\uFF1A4\u201330\uFF0C\u6216 -1 \u7531\u6A21\u578B\u5728\u6709\u6548\u8303\u56F4\u5185\u81EA\u52A8\u9009\u62E9\uFF08\u7F3A\u7701 -1\uFF09\u3002\u6309\u65F6\u957F\u8BA1\u8D39\u3002" },
        generate_audio: { type: "boolean", description: "\u662F\u5426\u751F\u6210\u4E0E\u753B\u9762\u540C\u6B65\u7684\u58F0\u97F3\uFF08\u4EBA\u58F0\u3001\u97F3\u6548\u3001\u80CC\u666F\u97F3\u4E50\uFF09\uFF0C\u7F3A\u7701 true\u3002\u5BF9\u767D\u653E\u5728\u53CC\u5F15\u53F7\u91CC\u6548\u679C\u66F4\u597D\u3002" },
        watermark: { type: "boolean", default: false, description: "\u662F\u5426\u5728\u53F3\u4E0B\u89D2\u52A0\u201CAI \u751F\u6210\u201D\u6C34\u5370\uFF0C\u7F3A\u7701 false\u3002" },
        output_format: { type: "string", enum: ["mp4", "mov"], description: "\u8F93\u51FA\u683C\u5F0F\uFF0C\u7F3A\u7701 mp4\u3002mov\uFF08yuv444p + PCM\uFF09\u8272\u5F69\u4FDD\u771F\u66F4\u597D\uFF0C\u9002\u5408\u540E\u671F\uFF1B\u90E8\u5206\u64AD\u653E\u5668\u4E0D\u652F\u6301\u3002" },
        return_last_frame: { type: "boolean", description: "\u662F\u5426\u8FD4\u56DE\u5C3E\u5E27\u56FE\uFF08jpeg\uFF09\uFF0C\u7528\u4E8E\u628A\u591A\u6BB5\u89C6\u9891\u9996\u5C3E\u76F8\u63A5\u3002" },
        priority: { type: "integer", minimum: 0, maximum: 9, description: "\u540C\u4E00\u63A5\u5165\u70B9\u5185\u7684\u6392\u961F\u4F18\u5148\u7EA7 0\u20139\uFF0C\u8D8A\u5927\u8D8A\u5148\u6267\u884C\uFF0C\u7F3A\u7701 0\u3002" },
        safety_identifier: { type: "string", minLength: 1, maxLength: 64, description: "\u7EC8\u7AEF\u7528\u6237\u7684\u56FA\u5B9A\u6807\u8BC6\uFF08\u5EFA\u8BAE\u54C8\u5E0C\u540E\u7684\u7528\u6237 ID\uFF09\uFF0C\u7528\u4E8E\u5E73\u53F0\u5B89\u5168\u68C0\u6D4B\u3002" }
      }
    },
    scenarios: {
      text: {
        summary: "\u6587\u751F\u89C6\u9891\uFF1A\u53EA\u7528\u63D0\u793A\u8BCD\u3002",
        when: "\u6CA1\u6709\u4EFB\u4F55\u7D20\u6750\u65F6\u7528\u3002\u6709\u9996\u5E27\u56FE\u7528 first_frame\uFF1B\u6709\u53C2\u8003\u56FE / \u89C6\u9891 / \u97F3\u9891\u7528 reference\u3002",
        input: {
          required: ["content"],
          properties: { content: content([textItem], 1, 1, "\u6070\u597D 1 \u4E2A\u6587\u672C\u5143\u7D20\u3002") }
        },
        example: { content: [{ type: "text", text: "\u5C0F\u732B\u5BF9\u7740\u955C\u5934\u6253\u54C8\u6B20\uFF0C\u5348\u540E\u9633\u5149\uFF0C\u7535\u5F71\u611F" }], ratio: "16:9", duration: 5 }
      },
      first_frame: {
        summary: "\u9996\u5E27\u751F\u89C6\u9891\uFF1A\u6307\u5B9A 1 \u5F20\u56FE\u4F5C\u4E3A\u7B2C\u4E00\u5E27\u3002",
        when: "\u8981\u6C42\u7B2C\u4E00\u5E27\u4E25\u683C\u7B49\u4E8E\u67D0\u5F20\u56FE\u65F6\u7528\u3002\u8F93\u51FA\u5BBD\u9AD8\u6BD4\u81EA\u52A8\u8DDF\u968F\u9996\u5E27\u56FE\uFF08ratio \u56FA\u5B9A\u4E3A adaptive\uFF09\u3002",
        input: {
          required: ["content"],
          properties: {
            content: content([textItem, imageItem(["first_frame"])], 1, 2, "1 \u5F20 role=first_frame \u7684\u56FE\u7247\uFF0C\u52A0\u53EF\u9009\u7684 1 \u4E2A\u6587\u672C\u63D0\u793A\u8BCD\u3002")
          }
        },
        omit: ["ratio"],
        fixed: { ratio: "adaptive" },
        checks: [count({ role: "first_frame" }, 1, 1, "first-frame images"), count({ type: "text" }, void 0, 1, "text prompts")],
        example: {
          content: [
            { type: "text", text: "\u955C\u5934\u7F13\u7F13\u63A8\u8FDB\uFF0C\u4EBA\u7269\u56DE\u5934\u5FAE\u7B11" },
            { type: "image_url", image_url: { url: ex("first.png") }, role: "first_frame" }
          ],
          duration: 5
        }
      },
      first_last_frame: {
        summary: "\u9996\u5C3E\u5E27\u751F\u89C6\u9891\uFF1A\u6307\u5B9A\u7B2C\u4E00\u5E27\u548C\u6700\u540E\u4E00\u5E27\u3002",
        when: "\u8981\u4E25\u683C\u63A7\u5236\u5F00\u5934\u548C\u7ED3\u5C3E\u753B\u9762\u65F6\u7528\u3002\u5C3E\u5E27\u5BBD\u9AD8\u6BD4\u4E0E\u9996\u5E27\u4E0D\u4E00\u81F4\u65F6\u4F1A\u88AB\u88C1\u526A\u9002\u914D\u3002",
        input: {
          required: ["content"],
          properties: {
            content: content([textItem, imageItem(["first_frame", "last_frame"])], 2, 3, "1 \u5F20 role=first_frame\u30011 \u5F20 role=last_frame \u7684\u56FE\u7247\uFF0C\u52A0\u53EF\u9009\u7684 1 \u4E2A\u6587\u672C\u63D0\u793A\u8BCD\u3002")
          }
        },
        omit: ["ratio"],
        fixed: { ratio: "adaptive" },
        checks: [
          count({ role: "first_frame" }, 1, 1, "first-frame images"),
          count({ role: "last_frame" }, 1, 1, "last-frame images"),
          count({ type: "text" }, void 0, 1, "text prompts")
        ],
        example: {
          content: [
            { type: "text", text: "\u82B1\u82DE\u7F13\u7F13\u7EFD\u653E\u6210\u76DB\u5F00\u7684\u82B1" },
            { type: "image_url", image_url: { url: ex("bud.png") }, role: "first_frame" },
            { type: "image_url", image_url: { url: ex("bloom.png") }, role: "last_frame" }
          ]
        }
      },
      reference: {
        summary: `\u5168\u6A21\u6001\u53C2\u8003\u751F\u89C6\u9891\uFF1A\u53C2\u8003\u56FE\u7247\uFF08\u2264 ${v.maxImages}\uFF09\u3001\u89C6\u9891\uFF08\u2264 ${v.maxVideos}\uFF09\u3001\u97F3\u9891\uFF08\u2264 ${v.maxAudios}\uFF09\u751F\u6210\u65B0\u89C6\u9891\u3002`,
        when: "\u8981\u53C2\u8003\u4EBA\u7269\u3001\u7269\u4F53\u3001\u98CE\u683C\u3001\u8FD0\u955C\u3001\u97F3\u8272\u7B49\u751F\u6210\u5168\u65B0\u89C6\u9891\u65F6\u7528\u3002\u6539\u5DF2\u6709\u89C6\u9891\u7528 edit\uFF0C\u63A5\u7740\u5DF2\u6709\u89C6\u9891\u5F80\u524D / \u5F80\u540E\u62CD\u7528 extend\u3002",
        input: {
          required: ["content"],
          properties: {
            content: content(referenceItems, 1, maxReference, "\u53C2\u8003\u7D20\u6750\uFF08role \u5206\u522B\u4E3A reference_image / reference_video / reference_audio\uFF09\u52A0\u53EF\u9009\u7684 1 \u4E2A\u6587\u672C\u63D0\u793A\u8BCD\uFF1B\u81F3\u5C11 1 \u4E2A\u7D20\u6750\u3002")
          }
        },
        fixed: { omni_reference_task_type: "reference" },
        checks: [count({ type: ["image_url", "video_url", "audio_url"] }, 1, void 0, "reference media"), ...referenceLimits],
        example: {
          content: [
            { type: "text", text: "@\u56FE\u72471 \u91CC\u7684\u5C0F\u72D7\u5728\u6D77\u8FB9\u5954\u8DD1\uFF0C\u53C2\u8003 @\u89C6\u98911 \u7684\u8FD0\u955C" },
            { type: "image_url", image_url: { url: ex("dog.png") }, role: "reference_image" },
            { type: "video_url", video_url: { url: ex("camera.mp4") }, role: "reference_video" }
          ],
          ratio: "16:9",
          duration: 10
        }
      },
      edit: {
        summary: "\u89C6\u9891\u7F16\u8F91\uFF1A\u66FF\u6362\u4E3B\u4F53\u3001\u589E\u5220\u5BF9\u8C61\u3001\u5C40\u90E8\u91CD\u7ED8\u3001\u6539\u97F3\u9891\u7B49\uFF0C\u8F93\u51FA\u4E0E\u539F\u89C6\u9891\u540C\u5BBD\u9AD8\u6BD4\u3001\u540C\u65F6\u957F\u3002",
        when: "\u4FEE\u6539\u5DF2\u6709\u89C6\u9891\u65F6\u7528\u3002\u63D0\u793A\u8BCD\u8981\u5199\u660E\u7F16\u8F91\u610F\u56FE\uFF08\u7F16\u8F91 / \u589E\u52A0 / \u5220\u9664 / \u4FEE\u6539 / \u66FF\u6362 / \u6539\u6210\uFF09\uFF0C\u5E76\u7528 @\u89C6\u98911 \u6307\u660E\u8981\u7F16\u8F91\u7684\u89C6\u9891\u3002",
        input: {
          required: ["content"],
          properties: {
            content: content(referenceItems, 2, maxReference, "1 \u4E2A\u6587\u672C\u63D0\u793A\u8BCD\uFF08\u5199\u660E\u7F16\u8F91\u610F\u56FE\uFF09+ \u81F3\u5C11 1 \u4E2A role=reference_video \u7684\u5F85\u7F16\u8F91\u89C6\u9891\uFF084\u201330 \u79D2\uFF09\uFF0C\u53EF\u518D\u52A0\u53C2\u8003\u56FE\u7247 / \u97F3\u9891\u3002")
          }
        },
        omit: ["ratio", "duration"],
        fixed: { omni_reference_task_type: "edit", ratio: "adaptive", duration: -1 },
        checks: [count({ type: "text" }, 1, 1, "text prompts"), count({ role: "reference_video" }, 1, v.maxVideos, "reference videos"), ...referenceLimits.slice(1)],
        example: {
          content: [
            { type: "text", text: "\u628A @\u89C6\u98911 \u91CC\u7684\u4EBA\u7269\u8863\u670D\u6539\u6210\u7EA2\u8272" },
            { type: "video_url", video_url: { url: ex("source.mp4") }, role: "reference_video" }
          ]
        }
      },
      extend: {
        summary: "\u89C6\u9891\u5EF6\u957F\uFF1A\u5728\u5DF2\u6709\u89C6\u9891\u4E4B\u524D\u6216\u4E4B\u540E\u7EED\u5199\uFF0C\u8F93\u51FA\u5BBD\u9AD8\u6BD4\u8DDF\u968F\u539F\u89C6\u9891\u3002",
        when: "\u628A\u5DF2\u6709\u89C6\u9891\u5F80\u524D\u6216\u5F80\u540E\u5EF6\u957F\u65F6\u7528\u3002\u63D0\u793A\u8BCD\u8981\u5199\u660E\u5EF6\u957F\u610F\u56FE\uFF08\u5411\u524D / \u5411\u540E\u5EF6\u957F\u3001\u5EF6\u7EED\u3001\u7EED\u5199\uFF09\uFF0C\u5E76\u7528 @\u89C6\u98911 \u6307\u660E\u8981\u5EF6\u957F\u7684\u89C6\u9891\u3002",
        input: {
          required: ["content"],
          properties: {
            content: content(referenceItems, 2, maxReference, "1 \u4E2A\u6587\u672C\u63D0\u793A\u8BCD\uFF08\u5199\u660E\u5EF6\u957F\u610F\u56FE\uFF09+ \u81F3\u5C11 1 \u4E2A role=reference_video \u7684\u5F85\u5EF6\u957F\u89C6\u9891\uFF0C\u53EF\u518D\u52A0\u53C2\u8003\u56FE\u7247 / \u97F3\u9891\u3002")
          }
        },
        omit: ["ratio"],
        fixed: { omni_reference_task_type: "extend", ratio: "adaptive" },
        checks: [count({ type: "text" }, 1, 1, "text prompts"), count({ role: "reference_video" }, 1, v.maxVideos, "reference videos"), ...referenceLimits.slice(1)],
        example: {
          content: [
            { type: "text", text: "\u5411\u540E\u5EF6\u957F @\u89C6\u98911\uFF0C\u955C\u5934\u8DDF\u968F\u4EBA\u7269\u8D70\u51FA\u623F\u95F4" },
            { type: "video_url", video_url: { url: ex("source.mp4") }, role: "reference_video" }
          ],
          duration: 8
        }
      }
    },
    output: videoOutput,
    execution: {
      driver: "http",
      submit: {
        method: "POST",
        url: `{{config.BASE_URL}}${TASKS_PATH}`,
        headers: auth,
        body: {
          model: v.model,
          content: "{{input.content}}",
          resolution: "{{input.resolution?}}",
          ratio: "{{input.ratio?}}",
          duration: "{{input.duration?}}",
          generate_audio: "{{input.generate_audio?}}",
          watermark: "{{input.watermark?}}",
          output_format: "{{input.output_format?}}",
          return_last_frame: "{{input.return_last_frame?}}",
          priority: "{{input.priority?}}",
          safety_identifier: "{{input.safety_identifier?}}",
          omni_reference_task_type: "{{input.omni_reference_task_type?}}"
        }
      },
      poll: { method: "GET", url: `{{config.BASE_URL}}${TASKS_PATH}/{{remoteId}}`, headers: auth, intervalMs: 1e4, backoff: 1.5, maxIntervalMs: 6e4 },
      cancel: { method: "DELETE", url: `{{config.BASE_URL}}${TASKS_PATH}/{{remoteId}}`, headers: auth }
    },
    completion: {
      mode: "poll",
      remoteId: "$.id",
      status: {
        path: "$.status",
        map: { queued: "running", running: "running", succeeded: "succeeded", failed: "failed", expired: "failed", cancelled: "failed" }
      },
      result: {
        video_url: "$.content.video_url",
        last_frame_url: "$.content.last_frame_url",
        duration: "$.duration",
        ratio: "$.ratio",
        resolution: "$.resolution",
        framespersecond: "$.framespersecond",
        generate_audio: "$.generate_audio",
        output_format: "$.output_format",
        model: "$.model",
        usage: "$.usage"
      },
      error: "$.error.message"
    },
    policy: {
      // 按次计费、没有幂等键：结果不明一律 unknown，不重发
      idempotent: false,
      submitTimeoutMs: 6e4,
      pollTimeoutMs: 3e4,
      // 与上游 execution_expires_after 的缺省值（48 小时）对齐：上游没结束之前不在本地判超时，避免“本地失败、上游照常出片计费”
      deadlineMs: 48 * 36e5
    },
    rules: [
      {
        text: "\u6587\u751F\u3001\u9996\u5E27\u3001\u9996\u5C3E\u5E27\u3001\u5168\u6A21\u6001\u53C2\u8003\u662F\u4E92\u65A5\u7684\u51E0\u79CD\u7528\u6CD5\uFF0C\u4E0D\u80FD\u6DF7\u7528\uFF08\u5B98\u65B9\uFF1A3 \u79CD\u4E92\u65A5\u573A\u666F\uFF09\uFF1A\u6240\u4EE5\u5404\u81EA\u662F\u4E00\u4E2A\u573A\u666F\uFF0Ccontent \u91CC\u5141\u8BB8\u7684 role \u5404\u4E0D\u76F8\u540C\u3002",
        enforcedBy: "sdk",
        evidence: [DOCS2.create, v.testFile]
      },
      {
        text: "\u9996\u5E27 / \u9996\u5C3E\u5E27\u3001\u89C6\u9891\u7F16\u8F91\u3001\u89C6\u9891\u5EF6\u957F\u53EA\u652F\u6301 ratio=adaptive\uFF0C\u7F16\u8F91\u8FD8\u8981\u6C42 duration=-1\uFF1A\u8FD9\u4E9B\u573A\u666F\u91CC\u7531 SDK \u56FA\u5B9A\u4F20\u5165\uFF0C\u8C03\u7528\u65B9\u4E0D\u80FD\u6539\u3002\u5B98\u65B9\uFF1A\u4E0D\u6EE1\u8DB3\u4F1A\u5F02\u6B65\u62A5\u9519 InvalidParameter.TaskTypeConstraint\u3002",
        scenarios: ["first_frame", "first_last_frame", "edit", "extend"],
        enforcedBy: "sdk",
        evidence: [DOCS2.guide, v.testFile]
      },
      {
        text: `\u53C2\u8003\u7D20\u6750\u4E0A\u9650\uFF1A\u56FE\u7247 ${v.maxImages} \u5F20\u3001\u89C6\u9891 ${v.maxVideos} \u4E2A\u3001\u97F3\u9891 ${v.maxAudios} \u6BB5\uFF1B\u5206\u8FA8\u7387\u53EA\u6709 ${v.resolutions.join(" / ")}\u3002`,
        fields: ["content", "resolution"],
        enforcedBy: "sdk",
        evidence: [DOCS2.guide, v.testFile]
      },
      {
        text: "edit / extend \u573A\u666F\u91CC\u663E\u5F0F\u4F20 omni_reference_task_type\uFF0C\u53C2\u6570\u4E0D\u5408\u6CD5\u65F6\u63D0\u4EA4\u5373\u62A5\u9519\uFF08\u540C\u6B65\uFF09\uFF0C\u800C\u4E0D\u662F\u6392\u961F\u540E\u624D\u5931\u8D25\uFF1B\u4F46\u6A21\u578B\u4ECD\u4F1A\u6309\u63D0\u793A\u8BCD\u5224\u65AD\u4EFB\u52A1\u7C7B\u578B\uFF0C\u63D0\u793A\u8BCD\u6CA1\u5199\u660E\u7F16\u8F91 / \u5EF6\u957F\u610F\u56FE\u65F6\u4F1A\u5F02\u6B65\u62A5\u9519 InvalidParameter.TaskTypeMismatch\u3002",
        scenarios: ["edit", "extend"],
        enforcedBy: "upstream",
        evidence: [DOCS2.guide]
      },
      {
        text: "\u89C6\u9891\u7F16\u8F91\u7684\u5F85\u7F16\u8F91\u89C6\u9891\u5FC5\u987B 4\u201330 \u79D2\uFF1B\u53C2\u8003\u89C6\u9891\u3001\u53C2\u8003\u97F3\u9891\u5404\u81EA\u5408\u8BA1\u4E0D\u8D85\u8FC7 30 \u79D2\u3002SDK \u4E0D\u68C0\u67E5\u5A92\u4F53\u65F6\u957F\uFF0C\u53EA\u6709\u4E0A\u6E38\u4F1A\u62E6\u3002",
        fields: ["content"],
        enforcedBy: "upstream",
        evidence: [DOCS2.create]
      },
      {
        text: "\u4E0D\u652F\u6301\u76F4\u63A5\u4E0A\u4F20\u542B\u771F\u4EBA\u4EBA\u8138\u7684\u53C2\u8003\u56FE / \u89C6\u9891\uFF08\u4F1A\u88AB\u62D2\uFF1A\u2026PrivacyInformation\uFF09\u3002\u53EF\u7528\u672C\u8D26\u53F7 30 \u5929\u5185\u7531 Seedance 2.x \u751F\u6210\u7684\u542B\u4EBA\u8138\u89C6\u9891\u3001\u5E73\u53F0\u9884\u7F6E\u865A\u62DF\u4EBA\u50CF\uFF08asset://\uFF09\u6216\u5DF2\u6388\u6743\u7684\u771F\u4EBA\u7D20\u6750\u3002",
        enforcedBy: "upstream",
        evidence: [DOCS2.create, DOCS2.errors]
      },
      {
        text: "\u53D6\u6D88\u53EA\u5BF9\u6392\u961F\u4E2D\uFF08queued\uFF09\u7684\u4EFB\u52A1\u6709\u6548\uFF1B\u8FD0\u884C\u4E2D\u7684\u4EFB\u52A1\u65E0\u6CD5\u53D6\u6D88\uFF0C\u4F1A\u7EE7\u7EED\u6267\u884C\u5E76\u8BA1\u8D39\u3002",
        enforcedBy: "upstream",
        evidence: [DOCS2.cancel]
      },
      {
        text: "\u9996\u5E27\u56FE\u7247\u7684 role \u5728\u5B98\u65B9\u63A5\u53E3\u91CC\u53EF\u4EE5\u4E0D\u586B\uFF0C\u8FD9\u91CC\u8981\u6C42\u663E\u5F0F\u5199 role=first_frame\uFF0C\u907F\u514D\u548C\u53C2\u8003\u56FE\u6DF7\u6DC6\u3002",
        scenarios: ["first_frame"],
        enforcedBy: "sdk",
        evidence: [v.testFile]
      },
      "\u6682\u672A\u7EB3\u5165\uFF1A\u6837\u7247\u6A21\u5F0F\uFF08draft\uFF09\u3001\u8054\u7F51\u641C\u7D22\u5DE5\u5177\uFF08tools\uFF09\u3001\u56DE\u8C03\uFF08callback_url\uFF09\u3001\u81EA\u5B9A\u4E49\u4EFB\u52A1\u8D85\u65F6\uFF08execution_expires_after\uFF09\u3002\u9700\u8981\u65F6\u4F5C\u4E3A\u65B0\u5B57\u6BB5\u6216\u65B0\u573A\u666F\u52A0\u5165\u3002"
    ],
    errors: [
      { id: "invalid-media", match: { regex: "resource download failed|Error while downloading" }, hint: "\u53C2\u8003\u56FE\u7247\u3001\u89C6\u9891\u6216\u97F3\u9891\u65E0\u6CD5\u4E0B\u8F7D\uFF1A\u68C0\u67E5 URL \u662F\u5426\u516C\u7F51\u53EF\u8BBF\u95EE\u3001\u662F\u5426\u8FC7\u671F\uFF0C\u6216\u683C\u5F0F\u662F\u5426\u7B26\u5408\u8981\u6C42\u3002", nextAction: "fix_input" },
      { id: "real-person", match: { contains: "PrivacyInformation" }, hint: "\u53C2\u8003\u56FE\u6216\u89C6\u9891\u91CC\u53EF\u80FD\u6709\u771F\u4EBA\u4EBA\u8138\uFF0C\u5E73\u53F0\u4E0D\u63A5\u53D7\u3002\u6362\u6210\u672C\u8D26\u53F7 30 \u5929\u5185\u7531 Seedance \u751F\u6210\u7684\u4EBA\u50CF\u89C6\u9891\u3001\u9884\u7F6E\u865A\u62DF\u4EBA\u50CF\uFF08asset://\uFF09\uFF0C\u6216\u5DF2\u6388\u6743\u7684\u771F\u4EBA\u7D20\u6750\u3002", nextAction: "fix_input" },
      { id: "sensitive-content", match: { contains: "SensitiveContentDetected" }, hint: "\u8F93\u5165\u6216\u751F\u6210\u5185\u5BB9\u672A\u901A\u8FC7\u5185\u5BB9\u5B89\u5168\u5BA1\u6838\uFF08\u9519\u8BEF\u7801\u91CC\u7684 Input/Output \u6307\u51FA\u662F\u8F93\u5165\u8FD8\u662F\u8F93\u51FA\uFF09\u3002\u4FEE\u6539\u63D0\u793A\u8BCD\u6216\u7D20\u6750\u540E\u91CD\u8BD5\u3002", nextAction: "fix_input" },
      { id: "task-type-constraint", match: { contains: "TaskTypeConstraint" }, hint: "\u53C2\u6570\u4E0E\u6A21\u578B\u5224\u5B9A\u7684\u4EFB\u52A1\u7C7B\u578B\u4E0D\u517C\u5BB9\uFF1A\u9996\u5E27 / \u9996\u5C3E\u5E27\u3001\u7F16\u8F91\u3001\u5EF6\u957F\u53EA\u652F\u6301 ratio=adaptive\uFF0C\u7F16\u8F91\u8FD8\u8981\u6C42 duration=-1\u3001\u5F85\u7F16\u8F91\u89C6\u9891 4\u201330 \u79D2\u3002\u6309\u62A5\u9519\u91CC\u7684 Issues \u4FEE\u6539\u3002", nextAction: "fix_input" },
      { id: "task-type-mismatch", match: { contains: "TaskTypeMismatch" }, hint: "\u6A21\u578B\u6309\u63D0\u793A\u8BCD\u5224\u5B9A\u7684\u4EFB\u52A1\u7C7B\u578B\u4E0E\u6240\u9009\u573A\u666F\u4E0D\u4E00\u81F4\uFF1A\u7F16\u8F91\u8981\u5199\u201C\u4FEE\u6539 / \u66FF\u6362 / \u5220\u9664 / \u589E\u52A0\u201D\u7B49\u7F16\u8F91\u610F\u56FE\uFF0C\u5EF6\u957F\u8981\u5199\u201C\u5411\u524D / \u5411\u540E\u5EF6\u957F\u3001\u7EED\u5199\u201D\uFF0C\u5E76\u7528 @\u89C6\u98911 \u6307\u660E\u76EE\u6807\u89C6\u9891\u3002", nextAction: "fix_input" },
      { id: "model-not-open", match: { contains: "ModelNotOpen" }, hint: "\u5F53\u524D\u8D26\u53F7\u8FD8\u6CA1\u5F00\u901A\u8BE5\u6A21\u578B\uFF1A\u5230\u65B9\u821F\u63A7\u5236\u53F0\u5F00\u901A\u7BA1\u7406\u5F00\u901A\uFF08Seedance 2.5 \u7CFB\u5217\u8981\u6C42\u4F59\u989D > 200 \u5143\u6216\u8D2D\u4E70\u8D44\u6E90\u5305\uFF09\u3002", nextAction: "ask_user", retryable: false },
      { id: "account-overdue", match: { contains: "AccountOverdueError" }, hint: "\u8D26\u53F7\u6B20\u8D39\uFF0C\u5230\u706B\u5C71\u5F15\u64CE\u8D39\u7528\u4E2D\u5FC3\u5145\u503C\u540E\u518D\u8BD5\u3002", nextAction: "ask_user", retryable: false },
      { id: "rate-limited", match: { status: 429 }, hint: "\u89E6\u53D1\u65B9\u821F\u9650\u6D41\uFF08RPM / TPM\uFF09\u3002SDK \u5DF2\u6309 Retry-After \u9000\u907F\uFF0C\u4ECD\u5931\u8D25\u8BF7\u7A0D\u540E\u518D\u8BD5\u6216\u7533\u8BF7\u63D0\u9AD8\u914D\u989D\u3002", nextAction: "wait" },
      { id: "auth", match: { status: [401, 403] }, hint: "API Key \u65E0\u6548\u6216\u6CA1\u6709\u6743\u9650\uFF1A\u68C0\u67E5 ARK_API_KEY\uFF0C\u786E\u8BA4 Key \u4E0E\u6A21\u578B\u5C5E\u4E8E\u540C\u4E00\u8D26\u53F7\u548C\u5730\u57DF\u3002", nextAction: "ask_user" },
      { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u4EFB\u52A1\u53EF\u80FD\u5DF2\u7ECF\u521B\u5EFA\u5E76\u4F1A\u8BA1\u8D39\u3002\u4E0D\u8981\u91CD\u65B0\u63D0\u4EA4\uFF1B\u5230\u65B9\u821F\u63A7\u5236\u53F0\u6309\u65F6\u95F4\u67E5\u627E\u4EFB\u52A1\uFF0C\u786E\u8BA4\u540E\u7528 resolve() \u7ED9\u7ED3\u8BBA\uFF08\u6709\u4EFB\u52A1\u5C31 track \u63A5\u4E0A\uFF09\u3002" }
    ],
    "x-billing": {
      paid: true,
      unit: "token",
      notes: ["usage.completion_tokens \u5373\u8BA1\u8D39 token\uFF1B\u6709\u6700\u4F4E\u7528\u91CF\uFF0C\u4E0D\u8DB3\u6309\u6700\u4F4E\u7528\u91CF\u8BA1", "\u53D6\u6D88\u53EA\u5BF9\u6392\u961F\u4E2D\u7684\u4EFB\u52A1\u6709\u6548"]
    },
    "x-model": v.model
  });
}

// node_modules/@miragari/aigc-capabilities/dist/capabilities/video.seedance-2-5/capability.js
var seedance25Standard = seedance25(SEEDANCE_2_5);

// node_modules/@miragari/aigc-capabilities/dist/capabilities/video.seedance-2-5-flash/capability.js
var seedance25Flash = seedance25(SEEDANCE_2_5_FLASH);

// node_modules/@miragari/aigc-capabilities/dist/capabilities/_shared/openai-image.js
var OPENAI_BASE_URL = "https://api.openai.com/v1";
var OPENAI_DOCS = {
  images: "https://platform.openai.com/docs/api-reference/images",
  guide: "https://platform.openai.com/docs/guides/image-generation",
  errors: "https://platform.openai.com/docs/guides/error-codes"
};
var GPT_IMAGE_2_6_SUNBURST = {
  id: "image.gpt-image-2-6-sunburst",
  model: "gpt-image-2.6-sunburst",
  title: "GPT Image 2.6 Sunburst",
  summary: "\u9AD8\u7CBE\u5EA6\u65D7\u8230\u7248\u672C\uFF0C\u9002\u5408\u590D\u6742\u7EC6\u8282\u4E0E\u7CBE\u7EC6\u7F16\u8F91",
  testFile: "test/openai-image.test.ts",
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE OpenAI \u5B98\u65B9\u63A5\u53E3\u5B9E\u6D4B\u901A\u8FC7\uFF1Agenerate\uFF081024x1024\u3001quality=low\u3001png\uFF0C\u7EA6 14.3s\uFF09\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4 /images/edits JSON \u8DEF\u5F84\u3001quality/background/moderation/n \u679A\u4E3E\u3001size \u8FB9\u754C\uFF0816px \u5BF9\u9F50\u3001\u5355\u8FB9 \u22643840\u3001\u957F\u77ED\u8FB9\u6BD4 \u22643:1\u3001\u6700\u5C0F\u50CF\u7D20\u9884\u7B97\uFF09\u4EE5\u53CA input_fidelity/response_format \u5747\u88AB\u4E0A\u6E38\u62D2\u7EDD\u3002\u672A\u5B9E\u6D4B\uFF1Aedit \u4ED8\u8D39\u51FA\u56FE\uFF08\u540C\u7CFB 2.6-flare \u5DF2\u5B9E\u6D4B\uFF09\u3001mask \u5C40\u90E8\u91CD\u7ED8\u3001transparent \u80CC\u666F\u3001jpeg/webp \u538B\u7F29\u3001\u591A\u56FE\u8F93\u5165\u4E0E n>1\u3002",
    evidence: [
      "capabilities/image.gpt-image-2-6-sunburst/fixtures/generate.json",
      "capabilities/image.gpt-image-2-6-sunburst/fixtures/error-download.json",
      "test/openai-image.test.ts"
    ]
  }
};
var GPT_IMAGE_2_6_FLARE = {
  id: "image.gpt-image-2-6-flare",
  model: "gpt-image-2.6-flare",
  title: "GPT Image 2.6 Flare",
  summary: "\u9AD8\u901F\u5EA6\u7248\u672C\uFF0C\u9002\u5408\u5FEB\u901F\u51FA\u56FE\u4E0E\u9AD8\u9891\u8FED\u4EE3",
  testFile: "test/openai-image.test.ts",
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE OpenAI \u5B98\u65B9\u63A5\u53E3\u5B9E\u6D4B\u901A\u8FC7\uFF1Agenerate\uFF081024x1024\u3001quality=low\u3001png\uFF0C\u7EA6 5.0s\uFF09\u548C edit\uFF08JSON body + data URL\uFF0C1024x1024\u3001quality=low\u3001png\uFF0C\u7EA6 4.7s\uFF09\u3002\u672A\u5B9E\u6D4B\uFF1Amask \u5C40\u90E8\u91CD\u7ED8\u3001transparent \u80CC\u666F\u3001jpeg/webp \u538B\u7F29\u3001\u591A\u56FE\u8F93\u5165\uFF082\u201316 \u5F20\uFF09\u4E0E n>1\u3002",
    evidence: [
      "capabilities/image.gpt-image-2-6-flare/fixtures/generate.json",
      "capabilities/image.gpt-image-2-6-flare/fixtures/edit.json",
      "test/openai-image.test.ts"
    ]
  }
};
var PIXELS3 = { min: 655360, max: 8294400, ratio: [1 / 3, 3] };
var IMAGE_REF = {
  type: "object",
  additionalProperties: false,
  required: ["image_url"],
  properties: {
    image_url: {
      type: "string",
      minLength: 1,
      description: "\u516C\u7F51\u53EF\u8BBF\u95EE\u7684\u56FE\u7247 URL\uFF0C\u6216 `data:image/<png|jpeg|webp>;base64,<data>`\u3002"
    }
  }
};
function openaiImage26(v) {
  return defineCapability({
    $schema: CAPABILITY_SCHEMA_URL,
    schemaVersion: 1,
    id: v.id,
    version: "3",
    status: v.verified ? "stable" : "experimental",
    tags: ["image", "openai", "gpt-image"],
    ...v.verified ? { verified: v.verified } : {},
    description: `${v.title}\uFF08OpenAI \u5B98\u65B9\u76F4\u8FDE\uFF0C${v.summary}\uFF09\uFF1A\u6587\u751F\u56FE\uFF08/images/generations\uFF09\u4E0E\u56FE\u751F\u56FE/\u7F16\u8F91\uFF08/images/edits\uFF0CJSON \u4F20\u56FE\uFF0C\u6700\u591A 16 \u5F20\u53C2\u8003\u56FE\uFF0C\u53EF\u9009\u8499\u7248\uFF09\u3002\u540C\u6B65\u8FD4\u56DE Base64 \u56FE\u7247\uFF08data[].b64_json\uFF09\uFF0C\u4E0D\u652F\u6301 response_format=url\u3002`,
    config: {
      BASE_URL: {
        type: "string",
        default: OPENAI_BASE_URL,
        pattern: BASE_URL_PATTERN,
        description: "OpenAI API \u7684 base URL\uFF08\u542B /v1\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF09\u3002\u8D70\u81EA\u5EFA\u4EE3\u7406\u65F6\u8986\u76D6\u3002"
      }
    },
    secrets: {
      OPENAI_API_KEY: { description: "OpenAI API Key\uFF08Bearer token\uFF09\uFF0C\u9700\u5F00\u901A\u5BF9\u5E94 GPT Image 2.6 \u6A21\u578B\u6743\u9650\u3002" }
    },
    input: {
      type: "object",
      properties: {
        prompt: {
          type: "string",
          minLength: 1,
          maxLength: 32e3,
          description: "\u56FE\u7247\u751F\u6210\u6216\u7F16\u8F91\u7684\u6587\u5B57\u63CF\u8FF0\uFF08\u5FC5\u586B\uFF0C\u6700\u591A 32000 \u5B57\u7B26\uFF09\u3002"
        },
        size: {
          type: "string",
          pattern: "^(auto|[1-9][0-9]{2,3}x[1-9][0-9]{2,3})$",
          description: "\u8F93\u51FA\u5C3A\u5BF8\uFF1A`auto`\uFF08\u7F3A\u7701\uFF09\u6216\u81EA\u5B9A\u4E49 `\u5BBDx\u9AD8`\uFF08\u5982 `1024x1024`\u3001`1536x1024`\uFF09\u3002\u81EA\u5B9A\u4E49\u5BBD\u9AD8\u5FC5\u987B\u5747\u4E3A 16 \u7684\u500D\u6570\u3001\u5355\u8FB9 \u2264 3840\u3001\u957F\u77ED\u8FB9\u6BD4 \u2264 3:1\u3001\u603B\u50CF\u7D20 655360\u20138294400\u3002"
        },
        quality: {
          type: "string",
          enum: ["low", "medium", "high", "auto"],
          description: "\u751F\u6210\u8D28\u91CF\uFF0C\u7F3A\u7701 auto\u3002\u8D28\u91CF\u8D8A\u9AD8\u8017\u65F6\u4E0E token \u8D39\u7528\u8D8A\u9AD8\u3002"
        },
        background: {
          type: "string",
          enum: ["auto", "opaque", "transparent"],
          description: "\u80CC\u666F\u900F\u660E\u5EA6\uFF0C\u7F3A\u7701 auto\u3002\u8BBE transparent \u65F6 output_format \u4E0D\u80FD\u662F jpeg\uFF08\u9700 png \u6216 webp\uFF09\u3002"
        },
        output_format: {
          type: "string",
          enum: ["png", "jpeg", "webp"],
          description: "\u8F93\u51FA\u56FE\u7247\u683C\u5F0F\uFF0C\u7F3A\u7701 png\u3002"
        },
        output_compression: {
          type: "integer",
          minimum: 0,
          maximum: 100,
          description: "\u538B\u7F29\u7387 0\u2013100\uFF0C\u4EC5 output_format \u4E3A jpeg \u6216 webp \u65F6\u6709\u6548\u3002"
        },
        n: {
          type: "integer",
          minimum: 1,
          maximum: 10,
          description: "\u5355\u6B21\u751F\u6210\u56FE\u7247\u5F20\u6570 1\u201310\uFF0C\u7F3A\u7701 1\u3002"
        },
        moderation: {
          type: "string",
          enum: ["auto", "low"],
          description: "\u5185\u5BB9\u5BA1\u67E5\u4E25\u683C\u5EA6\uFF0C\u7F3A\u7701 auto\u3002"
        },
        user: {
          type: "string",
          minLength: 1,
          description: "\u7EC8\u7AEF\u7528\u6237\u6807\u8BC6\uFF08\u517C\u5BB9\u5B57\u6BB5\uFF09\uFF0C\u5EFA\u8BAE\u4F20\u54C8\u5E0C\u540E\u7684\u7528\u6237 ID\u3002"
        },
        safety_identifier: {
          type: "string",
          minLength: 1,
          maxLength: 64,
          description: "\u7EC8\u7AEF\u7528\u6237\u56FA\u5B9A\u5B89\u5168\u6807\u8BC6\uFF08\u226464 \u5B57\u7B26\uFF0C\u5EFA\u8BAE\u54C8\u5E0C\u503C\uFF09\u3002"
        }
      }
    },
    scenarios: {
      generate: {
        summary: "\u6587\u751F\u56FE\uFF1A\u901A\u8FC7 POST /images/generations \u51ED\u63D0\u793A\u8BCD\u751F\u6210\u56FE\u7247\u3002",
        when: "\u6CA1\u6709\u53C2\u8003\u56FE\u3001\u7EAF\u6587\u5B57\u751F\u56FE\u65F6\u7528\u3002\u9700\u8981\u53C2\u8003\u5DF2\u6709\u56FE\u7247\u6216\u5C40\u90E8\u91CD\u7ED8\u65F6\u7528 edit\u3002",
        fixed: { _endpoint: "generations" },
        input: {
          required: ["prompt"],
          properties: {}
        },
        checks: [{ kind: "pixelArea", field: "size", ...PIXELS3 }],
        example: {
          prompt: "\u4E00\u53EA\u6781\u7B80\u98CE\u683C\u7684\u7EA2\u8272\u9676\u74F7\u9A6C\u514B\u676F\u653E\u5728\u767D\u8272\u684C\u9762\u4E0A\uFF0C\u68DA\u62CD\u67D4\u5149",
          size: "1024x1024",
          quality: "medium",
          output_format: "png"
        }
      },
      edit: {
        summary: "\u56FE\u751F\u56FE / \u7F16\u8F91\uFF1A\u901A\u8FC7 POST /images/edits\uFF08JSON\uFF09\u57FA\u4E8E 1\u201316 \u5F20\u53C2\u8003\u56FE\u7F16\u8F91\u6216\u878D\u5408\u3002",
        when: "\u9700\u8981\u4FEE\u6539\u5DF2\u6709\u56FE\u7247\u3001\u878D\u5408\u591A\u5F20\u53C2\u8003\u56FE\uFF0C\u6216\u914D\u5408\u900F\u660E PNG mask \u5C40\u90E8\u91CD\u7ED8\u65F6\u7528\u3002",
        fixed: { _endpoint: "edits" },
        input: {
          required: ["prompt", "images"],
          properties: {
            images: {
              type: "array",
              minItems: 1,
              maxItems: 16,
              items: IMAGE_REF,
              description: "\u53C2\u8003\u56FE\u5217\u8868\uFF081\u201316 \u5F20\uFF09\uFF0C\u6BCF\u9879\u4E3A { image_url }\uFF08\u516C\u7F51 URL \u6216 data URL\uFF09\u3002"
            },
            mask: {
              ...IMAGE_REF,
              description: "\u53EF\u9009\u8499\u7248\u56FE\u7247\uFF08{ image_url }\uFF0C\u5E26\u900F\u660E\u901A\u9053\u7684 PNG\uFF0C\u900F\u660E\u533A\u57DF\u8868\u793A\u91CD\u7ED8\u533A\u57DF\uFF0C\u5C3A\u5BF8\u987B\u4E0E\u4E3B\u56FE\u4E00\u81F4\uFF09\u3002"
            }
          }
        },
        checks: [{ kind: "pixelArea", field: "size", ...PIXELS3 }],
        example: {
          prompt: "\u628A\u6C7D\u8F66\u8F66\u8EAB\u989C\u8272\u6539\u6210\u54D1\u5149\u9ED1\uFF0C\u4FDD\u6301\u80CC\u666F\u548C\u5149\u5F71\u4E0D\u53D8",
          images: [{ image_url: "https://example.com/car.png" }],
          size: "1024x1024",
          quality: "medium"
        }
      }
    },
    output: imageOutput,
    execution: {
      driver: "http",
      submit: {
        method: "POST",
        url: "{{config.BASE_URL}}/images/{{input._endpoint}}",
        headers: { Authorization: "Bearer {{secret.OPENAI_API_KEY}}" },
        body: {
          model: v.model,
          prompt: "{{input.prompt}}",
          images: "{{input.images?}}",
          mask: "{{input.mask?}}",
          size: "{{input.size?}}",
          quality: "{{input.quality?}}",
          background: "{{input.background?}}",
          output_format: "{{input.output_format?}}",
          output_compression: "{{input.output_compression?}}",
          n: "{{input.n?}}",
          moderation: "{{input.moderation?}}",
          user: "{{input.user?}}",
          safety_identifier: "{{input.safety_identifier?}}"
        }
      }
    },
    completion: {
      mode: "sync"
    },
    policy: {
      idempotent: false,
      submitTimeoutMs: 18e4,
      deadlineMs: 2e5,
      maxSubmitAttempts: 3
    },
    rules: [
      {
        text: "\u81EA\u5B9A\u4E49 size \u7684\u603B\u50CF\u7D20\u5728 655360\u20138294400 \u4E4B\u95F4\u3001\u957F\u77ED\u8FB9\u6BD4\u4E0D\u8D85\u8FC7 3:1\uFF08SDK \u901A\u8FC7 pixelArea \u9884\u68C0\uFF09\uFF1B\u6B64\u5916\u5BBD\u548C\u9AD8\u5FC5\u987B\u90FD\u662F 16 \u7684\u500D\u6570\u4E14\u5355\u8FB9 \u2264 3840\uFF08\u7531\u4E0A\u6E38\u68C0\u67E5\uFF09\u3002",
        fields: ["size"],
        enforcedBy: "sdk",
        verified: "2026-12-03",
        evidence: [OPENAI_DOCS.images, v.testFile]
      },
      {
        text: "background=transparent \u65F6 output_format \u4E0D\u80FD\u662F jpeg\uFF08\u4E0A\u6E38\u4F1A\u62A5\u9519 invalid_transparent_background_output_format\uFF09\uFF0C\u8BF7\u7528 png \u6216 webp\u3002",
        fields: ["background", "output_format"],
        enforcedBy: "upstream",
        verified: "2026-12-03",
        evidence: [OPENAI_DOCS.images]
      },
      {
        text: "GPT Image 2.6 \u56FA\u5B9A\u8FD4\u56DE b64_json\uFF0C\u4E0D\u652F\u6301 response_format\uFF08\u4F20\u4E86\u62A5 unknown_parameter\uFF09\uFF0C\u4E5F\u4E0D\u652F\u6301 input_fidelity\uFF08\u4F20\u4E86\u62A5 invalid_input_fidelity_model\uFF09\uFF1B\u8FD9\u4E24\u4E2A\u5B57\u6BB5\u4E0D\u5728 Schema \u4E2D\uFF0C\u4F20\u4E86\u4F1A\u88AB\u672C\u5730\u62D2\u7EDD\u3002",
        enforcedBy: "sdk",
        verified: "2026-12-03",
        evidence: [v.testFile]
      },
      {
        text: "\u672C\u5730\u4E8C\u8FDB\u5236\u4E0A\u4F20\uFF08multipart/form-data\uFF09\u4E0E\u6D41\u5F0F\u90E8\u5206\u56FE\uFF08stream / partial_images\uFF09\u6682\u672A\u7EB3\u5165\u672C\u5B9A\u4E49\uFF1Bedit \u573A\u666F\u4F7F\u7528 JSON \u65B9\u5F0F\u4F20\u5165\u516C\u7F51 URL \u6216 data URL\u3002",
        enforcedBy: "none",
        evidence: [OPENAI_DOCS.images]
      }
    ],
    errors: [
      { id: "transparent-jpeg", match: { contains: "invalid_transparent_background_output_format" }, hint: "\u900F\u660E\u80CC\u666F\u4E0D\u652F\u6301 jpeg \u8F93\u51FA\uFF1A\u628A output_format \u6539\u4E3A png \u6216 webp\uFF08\u6216\u4E0D\u4F20\u4F7F\u7528\u9ED8\u8BA4 png\uFF09\u3002", nextAction: "fix_input" },
      { id: "invalid-image", match: { regex: "Failed to download file|invalid_image" }, hint: "\u53C2\u8003\u56FE\u6216\u8499\u7248\u65E0\u6CD5\u4E0B\u8F7D/\u89E3\u6790\uFF1A\u786E\u8BA4 URL \u516C\u7F51\u53EF\u8BBF\u95EE\uFF0C\u6216\u6539\u7528 data:image/png;base64,... \u683C\u5F0F\u3002", nextAction: "fix_input" },
      { id: "content-policy", match: { regex: "moderation_blocked|content_policy_violation|safety_system" }, hint: "\u63D0\u793A\u8BCD\u6216\u53C2\u8003\u56FE\u89E6\u53D1 OpenAI \u5185\u5BB9\u5B89\u5168\u5BA1\u6838\u3002\u8C03\u6574\u63D0\u793A\u8BCD\u6216\u7D20\u6750\u540E\u518D\u8BD5\u3002", nextAction: "fix_input" },
      { id: "insufficient-quota", match: { status: 429, contains: "insufficient_quota" }, hint: "OpenAI \u8D26\u6237\u4F59\u989D\u6216\u914D\u989D\u4E0D\u8DB3\uFF0C\u91CD\u8BD5\u4E0D\u4F1A\u6210\u529F\u3002\u8BF7\u5148\u5145\u503C\u6216\u8C03\u6574\u989D\u5EA6\u4E0A\u9650\u3002", nextAction: "ask_user", retryable: false },
      { id: "rate-limited", match: { status: 429 }, hint: "\u89E6\u53D1 OpenAI \u9650\u6D41\uFF08RPM / IPM\uFF09\u3002SDK \u5DF2\u6309 Retry-After \u9000\u907F\uFF0C\u4ECD\u5931\u8D25\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", nextAction: "wait" },
      { id: "auth", match: { status: [401, 403] }, hint: "OPENAI_API_KEY \u65E0\u6548\u3001\u8FC7\u671F\uFF0C\u6216\u5F53\u524D\u7EC4\u7EC7\u672A\u901A\u8FC7\u9A8C\u8BC1/\u65E0\u6743\u8BBF\u95EE\u8BE5\u6A21\u578B\u3002", nextAction: "ask_user" },
      { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u4E0A\u6E38\u53EF\u80FD\u5DF2\u7ECF\u51FA\u56FE\u5E76\u8BA1\u8D39\u3002\u4E0D\u8981\u81EA\u52A8\u91CD\u53D1\uFF0C\u8BF7\u5148\u5728 OpenAI \u63A7\u5236\u53F0\u6838\u5BF9\u7528\u91CF\u540E\u518D\u7528 resolve() \u7ED3\u5355\u3002" }
    ],
    "x-billing": {
      paid: true,
      unit: "token",
      notes: ["\u6309\u8F93\u5165\u6587\u672C/\u56FE\u50CF token \u4E0E\u8F93\u51FA\u56FE\u50CF token \u8BA1\u8D39\uFF0C\u8BE6\u89C1 usage \u5B57\u6BB5"]
    },
    "x-model": v.model
  });
}

// node_modules/@miragari/aigc-capabilities/dist/capabilities/image.gpt-image-2-6-sunburst/capability.js
var gptImage26Sunburst = openaiImage26(GPT_IMAGE_2_6_SUNBURST);

// node_modules/@miragari/aigc-capabilities/dist/capabilities/image.gpt-image-2-6-flare/capability.js
var gptImage26Flare = openaiImage26(GPT_IMAGE_2_6_FLARE);

// node_modules/@miragari/aigc-capabilities/dist/capabilities/_shared/gemini-image.js
var GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
var GEMINI_DOCS = {
  image: "https://ai.google.dev/gemini-api/docs/image-generation",
  api: "https://ai.google.dev/api/generate-content",
  errors: "https://ai.google.dev/gemini-api/docs/troubleshooting"
};
var RATIOS2 = ["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9", "1:4", "4:1", "1:8", "8:1"];
var GEMINI_3_PRO_IMAGE = {
  id: "image.gemini-3-pro-image",
  model: "gemini-3-pro-image",
  title: "Gemini 3 Pro Image",
  summary: "\u65D7\u8230\u63A8\u7406\u751F\u56FE\u4E0E\u591A\u56FE\u7F16\u8F91\uFF0C\u652F\u6301 1K/2K/4K \u9AD8\u6E05\u8F93\u51FA",
  aspectRatios: RATIOS2,
  imageSizes: ["1K", "2K", "4K"],
  testFile: "test/gemini-image.test.ts",
  verified: {
    date: "2026-12-03",
    notes: "\u901A\u8FC7 Gemini \u517C\u5BB9\u4EE3\u7406\uFF08baidu_sg /v1beta\uFF09\u5B9E\u6D4B\u901A\u8FC7\uFF1A\u6587\u751F\u56FE 1:1 1K\uFF08\u7EA6 16.1s\uFF09\u4E0E 8:1 1K\uFF08\u7EA6 18.2s\uFF09\uFF0C\u54CD\u5E94\u5305\u542B inlineData\u3001thoughtSignature\u3001usageMetadata \u4E0E modelVersion=gemini-3-pro-image\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u8BC1\u5B9E x-goog-api-key \u8BF7\u6C42\u5934\u53EF\u7528\u3001imageSize=512 \u4E0E\u975E\u6CD5\u6BD4\u4F8B 99:1 \u5747\u8FD4\u56DE HTTP 400 INVALID_ARGUMENT\u3002\u672A\u5B9E\u6D4B\uFF1A2K/4K \u8F93\u51FA\u3001\u56FE\u751F\u56FE/\u591A\u56FE\u7F16\u8F91\uFF08\u540C\u7CFB 3.1-flash \u5DF2\u5B9E\u6D4B\uFF09\u3001fileData\u3001systemInstruction \u4E0E safetySettings\u3002",
    evidence: [
      "capabilities/image.gemini-3-pro-image/fixtures/text2image.json",
      "capabilities/image.gemini-3-pro-image/fixtures/error-invalid-argument.json",
      "test/gemini-image.test.ts"
    ]
  }
};
var GEMINI_3_1_FLASH_IMAGE = {
  id: "image.gemini-3-1-flash-image",
  model: "gemini-3.1-flash-image",
  title: "Gemini 3.1 Flash Image",
  summary: "\u9AD8\u901F\u591A\u6A21\u6001\u751F\u56FE\u4E0E\u7F16\u8F91\uFF0C\u652F\u6301 512\u20134K \u6863\u4F4D\u53CA\u8D85\u5BBD/\u8D85\u957F\u6BD4\u4F8B",
  aspectRatios: RATIOS2,
  imageSizes: ["512", "1K", "2K", "4K"],
  testFile: "test/gemini-image.test.ts",
  verified: {
    date: "2026-12-03",
    notes: "\u901A\u8FC7 Gemini \u517C\u5BB9\u4EE3\u7406\uFF08baidu_sg /v1beta\uFF09\u5B9E\u6D4B\u901A\u8FC7\uFF1A\u6587\u751F\u56FE 1:1 1K\uFF08\u7EA6 7.6s\uFF09\u4E0E\u56FE\u751F\u56FE inlineData 1:1 1K\uFF08\u7EA6 8.4s\uFF09\uFF0CmodelVersion=gemini-3.1-flash-image\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4\u975E\u6CD5\u6BD4\u4F8B\u8FD4\u56DE HTTP 400 INVALID_ARGUMENT\u3002\u672A\u5B9E\u6D4B\uFF1A512/2K/4K \u8F93\u51FA\u3001fileData\u3001\u591A\u8F6E\u7F16\u8F91\u3001systemInstruction \u4E0E safetySettings\u3002",
    evidence: [
      "capabilities/image.gemini-3-1-flash-image/fixtures/text2image.json",
      "capabilities/image.gemini-3-1-flash-image/fixtures/img2img.json",
      "test/gemini-image.test.ts"
    ]
  }
};
var GEMINI_NANO_BANANA_2_1 = {
  id: "image.gemini-nano-banana-2-1",
  model: "gemini-nano-banana-2.1",
  title: "Gemini Nano Banana 2.1",
  summary: "Flash \u7EA7\u901F\u5EA6\u4E0E\u6210\u672C\u7684\u751F\u56FE\u4E0E\u591A\u56FE\u7F16\u8F91\uFF0C\u652F\u6301 1K/2K/4K \u4E0E\u8D85\u5BBD/\u8D85\u957F\u6BD4\u4F8B",
  aspectRatios: RATIOS2,
  imageSizes: ["1K", "2K", "4K"],
  testFile: "test/gemini-image.test.ts"
};
var TEXT_PART = {
  type: "object",
  additionalProperties: false,
  required: ["text"],
  properties: {
    text: { type: "string", minLength: 1, description: "\u6587\u672C\u63D0\u793A\u8BCD\u6216\u7F16\u8F91\u6307\u4EE4\u3002" }
  }
};
var INLINE_DATA_PART = {
  type: "object",
  additionalProperties: false,
  required: ["inlineData"],
  properties: {
    inlineData: {
      type: "object",
      additionalProperties: false,
      required: ["mimeType", "data"],
      properties: {
        mimeType: {
          type: "string",
          enum: ["image/png", "image/jpeg", "image/webp", "image/heic", "image/heif"],
          description: "\u5185\u8054\u53C2\u8003\u56FE\u7684 MIME \u7C7B\u578B\u3002"
        },
        data: {
          type: "string",
          minLength: 1,
          description: "\u7EAF Base64 \u56FE\u7247\u6570\u636E\uFF08\u4E0D\u5E26 data:image/...;base64, \u524D\u7F00\uFF09\u3002"
        }
      }
    }
  }
};
var FILE_DATA_PART = {
  type: "object",
  additionalProperties: false,
  required: ["fileData"],
  properties: {
    fileData: {
      type: "object",
      additionalProperties: false,
      required: ["mimeType", "fileUri"],
      properties: {
        mimeType: { type: "string", minLength: 1, description: "\u901A\u8FC7 Gemini Files API \u4E0A\u4F20\u6216\u4EE3\u7406\u652F\u6301\u7684\u6587\u4EF6 MIME \u7C7B\u578B\u3002" },
        fileUri: { type: "string", minLength: 1, description: "Gemini Files API \u8FD4\u56DE\u7684 fileUri\uFF08\u90E8\u5206\u4EE3\u7406\u4E5F\u63A5\u53D7\u516C\u7F51 URL\uFF09\u3002" }
      }
    }
  }
};
var CONTENT_ITEM = {
  type: "object",
  additionalProperties: false,
  required: ["parts"],
  properties: {
    role: { type: "string", enum: ["user", "model"], description: "\u5BF9\u8BDD\u89D2\u8272\uFF0C\u5355\u8F6E\u751F\u56FE/\u7F16\u8F91\u901A\u5E38\u4E3A user\uFF08\u53EF\u7701\uFF09\u3002" },
    parts: {
      type: "array",
      minItems: 1,
      items: { anyOf: [TEXT_PART, INLINE_DATA_PART, FILE_DATA_PART] },
      description: "\u5185\u5BB9\u5206\u7247\uFF1A\u53EF\u7EC4\u5408\u6587\u672C\uFF08text\uFF09\u3001\u5185\u8054 Base64 \u56FE\u7247\uFF08inlineData\uFF09\u6216 Files API \u5F15\u7528\uFF08fileData\uFF09\u3002"
    }
  }
};
function geminiImage(v) {
  return defineCapability({
    $schema: CAPABILITY_SCHEMA_URL,
    schemaVersion: 1,
    id: v.id,
    version: "2",
    status: v.verified ? "stable" : "experimental",
    tags: ["image", "gemini", "google"],
    ...v.verified ? { verified: v.verified } : {},
    description: `${v.title}\uFF08Google Gemini API \u6807\u51C6\u534F\u8BAE\uFF0C${v.summary}\uFF09\uFF1A\u57FA\u4E8E generateContent \u63A5\u53E3\u5B8C\u6210\u6587\u751F\u56FE\u3001\u56FE\u751F\u56FE\u4E0E\u591A\u8F6E\u5BF9\u8BDD\u7F16\u8F91\u3002\u652F\u6301\u5206\u8FA8\u7387\u6863\u4F4D ${v.imageSizes.join(" / ")}\uFF0C\u540C\u6B65\u8FD4\u56DE candidates[].content.parts[].inlineData\uFF08Base64\uFF09\u3002`,
    config: {
      BASE_URL: {
        type: "string",
        default: GEMINI_BASE_URL,
        pattern: BASE_URL_PATTERN,
        description: "Gemini API \u7684 base URL\uFF08\u542B /v1beta\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF09\u3002\u8D70\u517C\u5BB9\u4EE3\u7406\u65F6\u8986\u76D6\u6B64\u9879\u3002"
      }
    },
    secrets: {
      GEMINI_API_KEY: { description: "Gemini API Key \u6216\u517C\u5BB9\u4EE3\u7406\u5BC6\u94A5\uFF08\u901A\u8FC7\u8BF7\u6C42\u5934 x-goog-api-key \u4F20\u9012\uFF09\u3002" }
    },
    input: {
      type: "object",
      required: ["contents"],
      properties: {
        contents: {
          type: "array",
          minItems: 1,
          items: CONTENT_ITEM,
          description: "\u5BF9\u8BDD\u5185\u5BB9\u5217\u8868\uFF1A\u6587\u751F\u56FE\u4F20 1 \u6761\u542B text \u7684\u8BB0\u5F55\uFF1B\u56FE\u751F\u56FE/\u7F16\u8F91\u5728 parts \u4E2D\u540C\u65F6\u4F20\u5165 inlineData/fileData \u4E0E text\u3002"
        },
        systemInstruction: {
          type: "object",
          additionalProperties: false,
          required: ["parts"],
          description: "\u53EF\u9009\u7CFB\u7EDF\u63D0\u793A\u8BCD\u3002",
          properties: {
            parts: { type: "array", minItems: 1, items: TEXT_PART }
          }
        },
        generationConfig: {
          type: "object",
          additionalProperties: false,
          description: "\u751F\u6210\u914D\u7F6E\uFF08responseModalities\u3001imageConfig\u3001\u91C7\u6837\u53C2\u6570\u7B49\uFF09\u3002",
          default: { responseModalities: ["IMAGE"] },
          properties: {
            responseModalities: {
              type: "array",
              minItems: 1,
              maxItems: 2,
              uniqueItems: true,
              items: { type: "string", enum: ["IMAGE", "TEXT"] },
              default: ["IMAGE"],
              description: '\u671F\u671B\u8F93\u51FA\u7684\u6A21\u6001\uFF0C\u751F\u56FE\u5FC5\u987B\u5305\u542B IMAGE\uFF1B\u9700\u8981\u6A21\u578B\u540C\u65F6\u8FD4\u56DE\u8BF4\u660E\u6587\u5B57\u65F6\u4F20 ["TEXT", "IMAGE"]\u3002'
            },
            imageConfig: {
              type: "object",
              additionalProperties: false,
              description: "\u51FA\u56FE\u5C3A\u5BF8\u4E0E\u753B\u5E45\u914D\u7F6E\u3002",
              properties: {
                aspectRatio: {
                  type: "string",
                  enum: v.aspectRatios,
                  description: `\u8F93\u51FA\u5BBD\u9AD8\u6BD4\uFF0C\u53EF\u9009 ${v.aspectRatios.join(" / ")}\u3002`
                },
                imageSize: {
                  type: "string",
                  enum: v.imageSizes,
                  description: `\u8F93\u51FA\u5206\u8FA8\u7387\u6863\u4F4D\uFF0C\u53EF\u9009 ${v.imageSizes.join(" / ")}\uFF08\u5B98\u65B9\u7F3A\u7701 1K\uFF09\u3002`
                }
              }
            },
            temperature: { type: "number", minimum: 0, maximum: 2, description: "\u91C7\u6837\u6E29\u5EA6 0\u20132\u3002" },
            topP: { type: "number", minimum: 0, maximum: 1, description: "\u6838\u91C7\u6837\u6982\u7387\u9608\u503C 0\u20131\u3002" },
            seed: { type: "integer", description: "\u53EF\u9009\u968F\u673A\u79CD\u5B50\uFF08\u7528\u4E8E\u63D0\u5347\u53EF\u590D\u73B0\u6027\uFF09\u3002" },
            candidateCount: { type: "integer", minimum: 1, maximum: 4, description: "\u5019\u9009\u8F93\u51FA\u6570\uFF08\u90E8\u5206\u56FE\u50CF\u6A21\u578B\u4EC5\u652F\u6301 1\uFF09\u3002" }
          }
        },
        safetySettings: {
          type: "array",
          description: "\u53EF\u9009\u5B89\u5168\u8FC7\u6EE4\u9608\u503C\u5217\u8868\uFF08\u900F\u4F20\u5B98\u65B9 SafetySetting \u7ED3\u6784\uFF09\u3002",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["category", "threshold"],
            properties: {
              category: { type: "string", minLength: 1 },
              threshold: {
                type: "string",
                enum: ["OFF", "BLOCK_NONE", "BLOCK_ONLY_HIGH", "BLOCK_MEDIUM_AND_ABOVE", "BLOCK_LOW_AND_ABOVE"]
              }
            }
          }
        }
      }
    },
    output: geminiOutput,
    execution: {
      driver: "http",
      submit: {
        method: "POST",
        url: `{{config.BASE_URL}}/models/${v.model}:generateContent`,
        headers: { "x-goog-api-key": "{{secret.GEMINI_API_KEY}}" },
        body: {
          contents: "{{input.contents}}",
          systemInstruction: "{{input.systemInstruction?}}",
          generationConfig: "{{input.generationConfig?}}",
          safetySettings: "{{input.safetySettings?}}"
        }
      }
    },
    completion: {
      mode: "sync"
    },
    policy: {
      idempotent: false,
      submitTimeoutMs: 18e4,
      deadlineMs: 2e5,
      maxSubmitAttempts: 3
    },
    rules: [
      {
        text: "API Key \u901A\u8FC7\u8BF7\u6C42\u5934 x-goog-api-key \u4F20\u9012\uFF0C\u4E0D\u62FC\u63A5\u5728 URL query \u4E2D\uFF1BBASE_URL \u9ED8\u8BA4\u6307\u5411 Google \u5B98\u65B9 Gemini Developer API\uFF0C\u8D70\u517C\u5BB9\u4EE3\u7406\u65F6\u53EF\u8986\u76D6 BASE_URL\u3002",
        enforcedBy: "sdk",
        ...v.verified ? { verified: "2026-12-03" } : {},
        evidence: [GEMINI_DOCS.api, v.testFile]
      },
      {
        text: `imageConfig.aspectRatio \u4EC5\u5141\u8BB8 ${v.aspectRatios.join(" / ")}\uFF0CimageConfig.imageSize \u4EC5\u5141\u8BB8 ${v.imageSizes.join(" / ")}\uFF08Pro \u5B9E\u6D4B\u4E0D\u652F\u6301 512\uFF09\uFF1BinlineData.data \u5FC5\u987B\u662F\u7EAF Base64\uFF08\u4E0D\u5E26 data:image/...;base64, \u524D\u7F00\uFF09\u3002`,
        fields: ["contents", "generationConfig"],
        enforcedBy: "sdk",
        ...v.verified ? { verified: "2026-12-03" } : {},
        evidence: [GEMINI_DOCS.image, "capabilities/image.gemini-3-pro-image/fixtures/error-invalid-argument.json", v.testFile]
      },
      {
        text: "\u5982\u679C\u89E6\u53D1\u5B89\u5168\u62E6\u622A\uFF0C\u4E0A\u6E38\u53EF\u80FD\u4ECD\u8FD4\u56DE HTTP 200 \u4F46 candidates[0].finishReason \u4E3A SAFETY / IMAGE_SAFETY \u4E14\u4E0D\u542B inlineData \u56FE\u7247\u5206\u7247\uFF0C\u8C03\u7528\u65B9\u5E94\u68C0\u67E5 finishReason \u4E0E parts\u3002",
        enforcedBy: "upstream",
        evidence: [GEMINI_DOCS.api]
      }
    ],
    errors: [
      { id: "invalid-argument", match: { status: 400, contains: "INVALID_ARGUMENT" }, hint: "\u8BF7\u6C42\u53C2\u6570\u6216\u56FE\u7247\u683C\u5F0F/\u5C3A\u5BF8\u4E0D\u5408\u6CD5\uFF1A\u68C0\u67E5 contents.parts\u3001inlineData \u662F\u5426\u53BB\u9664\u4E86 data URI \u524D\u7F00\uFF0C\u4EE5\u53CA imageConfig \u53D6\u503C\u3002", nextAction: "fix_input" },
      { id: "safety-blocked", match: { regex: "SAFETY|PROHIBITED_CONTENT|IMAGE_SAFETY" }, hint: "\u8F93\u5165\u6216\u8F93\u51FA\u672A\u901A\u8FC7 Google \u5185\u5BB9\u5B89\u5168\u7B56\u7565\u3002\u8C03\u6574\u63D0\u793A\u8BCD\u6216\u53C2\u8003\u56FE\u540E\u518D\u8BD5\u3002", nextAction: "fix_input" },
      { id: "model-not-found", match: { status: 404, regex: "NOT_FOUND|model not exist" }, hint: "\u6A21\u578B\u4E0D\u5B58\u5728\u6216\u5F53\u524D API \u7248\u672C/\u4EE3\u7406\u8282\u70B9\u4E0D\u53EF\u7528\uFF1A\u68C0\u67E5\u6A21\u578B\u540D\u4E0E BASE_URL\u3002", nextAction: "ask_user", retryable: false },
      { id: "rate-limited", match: { status: 429 }, hint: "\u89E6\u53D1 Gemini \u914D\u989D\u6216\u901F\u7387\u9650\u5236\uFF08RESOURCE_EXHAUSTED\uFF09\u3002SDK \u5DF2\u9000\u907F\u91CD\u8BD5\uFF0C\u4ECD\u5931\u8D25\u8BF7\u68C0\u67E5\u914D\u989D\u4E0E\u8BA1\u8D39\u5C42\u7EA7\u3002", nextAction: "wait" },
      { id: "auth", match: { status: [401, 403] }, hint: "GEMINI_API_KEY \u65E0\u6548\u3001\u53D7\u9650\u6216\u5F53\u524D\u5730\u57DF\u4E0D\u652F\u6301\uFF1A\u68C0\u67E5 API Key \u53CA\u9879\u76EE\u6743\u9650\u3002", nextAction: "ask_user" },
      { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u4E0A\u6E38\u53EF\u80FD\u5DF2\u7ECF\u5B8C\u6210\u751F\u6210\u5E76\u8BA1\u8D39\uFF0C\u4E0D\u81EA\u52A8\u91CD\u53D1\u3002\u8BF7\u6838\u5BF9\u7528\u91CF\u540E\u7528 resolve() \u7ED3\u5355\u3002" }
    ],
    "x-billing": {
      paid: true,
      unit: "token",
      notes: ["\u6309\u8F93\u5165\u6587\u672C/\u56FE\u50CF token\u3001\u601D\u8003 token \u4E0E\u8F93\u51FA\u56FE\u50CF token \u8BA1\u8D39\uFF0C\u8BE6\u89C1 usageMetadata"]
    },
    "x-model": v.model
  });
}

// node_modules/@miragari/aigc-capabilities/dist/capabilities/image.gemini-3-pro-image/capability.js
var gemini3ProImage = geminiImage(GEMINI_3_PRO_IMAGE);

// node_modules/@miragari/aigc-capabilities/dist/capabilities/image.gemini-3-1-flash-image/capability.js
var gemini31FlashImage = geminiImage(GEMINI_3_1_FLASH_IMAGE);

// node_modules/@miragari/aigc-capabilities/dist/capabilities/image.gemini-nano-banana-2-1/capability.js
var geminiNanoBanana21 = geminiImage(GEMINI_NANO_BANANA_2_1);

// node_modules/@miragari/aigc-capabilities/dist/capabilities/_shared/dashscope.js
var DASHSCOPE_BASE_URL = "https://dashscope.aliyuncs.com/api/v1";
var DASHSCOPE_DOCS = {
  qwenImage: "https://help.aliyun.com/zh/model-studio/qwen-image-api",
  wanImage: "https://help.aliyun.com/zh/model-studio/wan2-7-image-api-reference",
  wanVideo: "https://help.aliyun.com/zh/model-studio/text-to-video-api-reference",
  wanI2v: "https://help.aliyun.com/zh/model-studio/image-to-video-api-reference",
  errors: "https://help.aliyun.com/zh/model-studio/error-code"
};
var DASHSCOPE_COMMON_ERRORS = [
  {
    id: "invalid-image",
    match: { regex: "URL hostname cannot be resolved|Failed to download image|Failed to establish a new connection|InvalidURL" },
    hint: "\u53C2\u8003\u56FE\u7247\u6216\u5A92\u4F53 URL \u65E0\u6CD5\u4E0B\u8F7D\uFF1A\u68C0\u67E5\u94FE\u63A5\u662F\u5426\u516C\u7F51\u53EF\u8BBF\u95EE\u3001\u662F\u5426\u8FC7\u671F\u6216\u57DF\u540D\u62FC\u5199\u9519\u8BEF\u3002",
    nextAction: "fix_input"
  },
  {
    id: "content-safety",
    match: { regex: "DataInspectionFailed|InputDataInspectionFailed|OutputDataInspectionFailed" },
    hint: "\u8F93\u5165\u6216\u8F93\u51FA\u672A\u901A\u8FC7\u963F\u91CC\u4E91\u5185\u5BB9\u5B89\u5168\u5BA1\u6838\u3002\u4FEE\u6539\u63D0\u793A\u8BCD\u6216\u53C2\u8003\u7D20\u6750\u540E\u518D\u8BD5\u3002",
    nextAction: "fix_input"
  },
  {
    id: "invalid-parameter",
    match: { contains: "InvalidParameter" },
    hint: "\u8BF7\u6C42\u53C2\u6570\u4E0D\u5408\u6CD5\uFF1A\u68C0\u67E5 size\uFF08\u4F7F\u7528\u661F\u53F7 width*height\uFF09\u3001duration\u3001n \u6216\u56FE\u7247\u683C\u5F0F\u9650\u5236\u3002",
    nextAction: "fix_input"
  },
  {
    id: "account-overdue",
    match: { regex: "Arrearage|AllocationQuota\\.FreeTierOnly" },
    hint: "\u963F\u91CC\u4E91\u767E\u70BC\u8D26\u6237\u6B20\u8D39\u6216\u514D\u8D39\u989D\u5EA6\u5DF2\u7528\u5C3D\uFF1A\u8BF7\u5230\u63A7\u5236\u53F0\u5145\u503C\u6216\u5F00\u901A\u6309\u91CF\u4ED8\u8D39\u3002",
    nextAction: "ask_user",
    retryable: false
  },
  {
    id: "rate-limited",
    match: { status: 429 },
    hint: "\u89E6\u53D1\u767E\u70BC\u9650\u6D41\uFF08Throttling\uFF09\u3002SDK \u5DF2\u9000\u907F\u91CD\u8BD5\uFF0C\u4ECD\u5931\u8D25\u8BF7\u7A0D\u540E\u518D\u8BD5\u6216\u63D0\u9AD8\u914D\u989D\u3002",
    nextAction: "wait"
  },
  {
    id: "auth",
    match: { status: [401, 403] },
    hint: "DASHSCOPE_API_KEY \u65E0\u6548\u3001\u8FC7\u671F\u6216\u65E0\u6743\u8BBF\u95EE\u8BE5\u6A21\u578B\uFF1A\u68C0\u67E5\u767E\u70BC\u63A7\u5236\u53F0 API Key \u4E0E\u5730\u57DF\uFF08\u5317\u4EAC/\u65B0\u52A0\u5761\u5BC6\u94A5\u4E0D\u901A\u7528\uFF09\u3002",
    nextAction: "ask_user"
  },
  {
    id: "outcome-unknown",
    match: { status: [500, 502, 503, 504] },
    hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u4EFB\u52A1\u53EF\u80FD\u5DF2\u53D7\u7406\u5E76\u8BA1\u8D39\u3002\u4E0D\u8981\u81EA\u52A8\u91CD\u53D1\uFF0C\u8BF7\u5230\u767E\u70BC\u63A7\u5236\u53F0\u6838\u5BF9\u4EFB\u52A1\u72B6\u6001\u540E\u518D\u7528 resolve() \u7ED3\u5355\u3002"
  }
];

// node_modules/@miragari/aigc-capabilities/dist/capabilities/image.qwen-image-3-pro/capability.js
var QWEN_IMAGE_3_PRO_MODEL = "qwen-image-3.0-pro";
var DASHSCOPE_MULTIMODAL_PATH = "/services/aigc/multimodal-generation/generation";
var TEST3 = "test/dashscope.test.ts";
var TEXT_ITEM = {
  type: "object",
  additionalProperties: false,
  required: ["text"],
  properties: {
    text: { type: "string", minLength: 1, description: "\u6587\u672C\u63D0\u793A\u8BCD\u6216\u56FE\u50CF\u7F16\u8F91\u6307\u4EE4\u3002" }
  }
};
var IMAGE_ITEM = {
  type: "object",
  additionalProperties: false,
  required: ["image"],
  properties: {
    image: { type: "string", minLength: 1, description: "\u53C2\u8003\u56FE\u7247\u516C\u7F51 URL \u6216 Base64 data URL\u3002" }
  }
};
var MESSAGE_ITEM = {
  type: "object",
  additionalProperties: false,
  required: ["role", "content"],
  properties: {
    role: { const: "user" },
    content: {
      type: "array",
      minItems: 1,
      items: { anyOf: [IMAGE_ITEM, TEXT_ITEM] },
      description: "\u5185\u5BB9\u5217\u8868\uFF1A\u6587\u751F\u56FE\u4F20 [{ text }]\uFF1B\u56FE\u751F\u56FE/\u7F16\u8F91\u5EFA\u8BAE\u5148\u6309\u987A\u5E8F\u653E\u53C2\u8003\u56FE { image }\uFF0C\u518D\u653E\u6307\u4EE4 { text }\u3002"
    }
  }
};
var qwenImage3Pro = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: "image.qwen-image-3-pro",
  version: "2",
  status: "stable",
  tags: ["image", "qwen", "dashscope", "aliyun"],
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE\u963F\u91CC\u4E91\u767E\u70BC\u5B9E\u6D4B\u901A\u8FC7\uFF1A\u6587\u751F\u56FE\uFF081024*1024\u3001n=1\u3001prompt_extend=false\u3001watermark=false\uFF0C\u7EA6 8.6s\uFF09\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4 parameters.n \u4E0A\u9650\u4E3A 6\u3001size \u5FC5\u987B\u4F7F\u7528\u661F\u53F7 width*height\u3001\u4E0D\u53EF\u4E0B\u8F7D\u53C2\u8003\u56FE\u8FD4\u56DE InvalidParameter + URL hostname cannot be resolved\u3002\u672A\u5B9E\u6D4B\uFF1A\u56FE\u751F\u56FE/\u591A\u56FE\u7F16\u8F91\u4ED8\u8D39\u51FA\u56FE\u3001prompt_extend=true\u3001n>1\u3002",
    evidence: [
      "capabilities/image.qwen-image-3-pro/fixtures/text2image.json",
      "capabilities/image.qwen-image-3-pro/fixtures/error-invalid-image.json",
      TEST3
    ]
  },
  description: "\u901A\u4E49\u5343\u95EE\u56FE\u50CF 3.0 Pro\uFF08\u963F\u91CC\u4E91\u767E\u70BC DashScope \u5B98\u65B9\u76F4\u8FDE\uFF09\uFF1A\u6587\u751F\u56FE\u4E0E\u56FE\u50CF\u7F16\u8F91\uFF08\u901A\u8FC7 messages[].content \u7EC4\u5408\u53C2\u8003\u56FE\u4E0E\u6307\u4EE4\uFF09\u3002\u540C\u6B65\u8FD4\u56DE\u56FE\u7247\u4E0B\u8F7D\u94FE\u63A5\uFF0824 \u5C0F\u65F6\u6709\u6548\uFF0C\u8BF7\u53CA\u65F6\u8F6C\u5B58\uFF09\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: DASHSCOPE_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "\u963F\u91CC\u4E91\u767E\u70BC DashScope API \u7684 base URL\uFF08\u542B /api/v1\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF09\u3002\u65B0\u52A0\u5761\u5730\u57DF\u53EF\u8986\u76D6\u4E3A https://dashscope-intl.aliyuncs.com/api/v1\u3002"
    }
  },
  secrets: {
    DASHSCOPE_API_KEY: { description: "\u963F\u91CC\u4E91\u767E\u70BC DashScope API Key\uFF08Bearer token\uFF09\uFF0C\u6CE8\u610F\u5317\u4EAC\u4E0E\u65B0\u52A0\u5761\u5730\u57DF\u5BC6\u94A5\u4E0D\u901A\u7528\u3002" }
  },
  input: {
    type: "object",
    required: ["messages"],
    properties: {
      messages: {
        type: "array",
        minItems: 1,
        maxItems: 1,
        items: MESSAGE_ITEM,
        description: "\u5355\u8F6E\u7528\u6237\u6D88\u606F\u5217\u8868\uFF08\u542B\u53C2\u8003\u56FE\u4E0E\u63D0\u793A\u8BCD\uFF09\u3002"
      },
      size: {
        type: "string",
        pattern: "^[1-9][0-9]{2,3}\\*[1-9][0-9]{2,3}$",
        description: "\u8F93\u51FA\u5C3A\u5BF8\uFF0C\u683C\u5F0F\u4E3A `\u5BBD*\u9AD8`\uFF08\u6CE8\u610F\u662F\u661F\u53F7 `*`\uFF0C\u5982 `1024*1024`\u3001`2048*1536`\uFF09\u3002"
      },
      n: {
        type: "integer",
        minimum: 1,
        maximum: 6,
        description: "\u751F\u6210\u5F20\u6570 1\u20136\uFF0C\u7F3A\u7701 1\u3002"
      },
      prompt_extend: {
        type: "boolean",
        description: "\u662F\u5426\u5F00\u542F\u667A\u80FD\u63D0\u793A\u8BCD\u6539\u5199\u3002"
      },
      negative_prompt: {
        type: "string",
        description: "\u53CD\u5411\u63D0\u793A\u8BCD\uFF08\u4E0D\u5E0C\u671B\u51FA\u73B0\u5728\u753B\u9762\u4E2D\u7684\u5185\u5BB9\uFF09\u3002"
      },
      watermark: {
        type: "boolean",
        default: false,
        description: "\u662F\u5426\u6DFB\u52A0\u6C34\u5370\uFF0C\u672C\u5B9A\u4E49\u7F3A\u7701 false\u3002"
      },
      seed: {
        type: "integer",
        minimum: 0,
        maximum: 2147483647,
        description: "\u968F\u673A\u79CD\u5B50\uFF080\u20132147483647\uFF09\u3002"
      }
    }
  },
  output: dashScopeImageOutput,
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: `{{config.BASE_URL}}${DASHSCOPE_MULTIMODAL_PATH}`,
      headers: { Authorization: "Bearer {{secret.DASHSCOPE_API_KEY}}" },
      body: {
        model: QWEN_IMAGE_3_PRO_MODEL,
        input: { messages: "{{input.messages}}" },
        parameters: {
          size: "{{input.size?}}",
          n: "{{input.n?}}",
          prompt_extend: "{{input.prompt_extend?}}",
          negative_prompt: "{{input.negative_prompt?}}",
          watermark: "{{input.watermark?}}",
          seed: "{{input.seed?}}"
        }
      }
    }
  },
  completion: { mode: "sync" },
  policy: {
    idempotent: false,
    submitTimeoutMs: 18e4,
    deadlineMs: 2e5,
    maxSubmitAttempts: 3
  },
  rules: [
    {
      text: "size \u5FC5\u987B\u7528\u661F\u53F7\u5206\u9694\uFF08width*height\uFF0C\u5982 1024*1024\uFF09\uFF0C\u4E0D\u80FD\u7528 x\uFF1Bn \u4E0A\u9650\u4E3A 6\uFF08\u5747\u5DF2\u7531 SDK \u6821\u9A8C\u5E76\u901A\u8FC7\u4E0A\u6E38\u63A2\u6D4B\u8BC1\u5B9E\uFF09\u3002",
      fields: ["size", "n"],
      enforcedBy: "sdk",
      verified: "2026-12-03",
      evidence: [DASHSCOPE_DOCS.qwenImage, TEST3]
    },
    {
      text: "\u56FE\u751F\u56FE/\u7F16\u8F91\u65F6\u53C2\u8003\u56FE\u5728 content \u4E2D\u7684\u987A\u5E8F\u5177\u6709\u8BED\u4E49\uFF0C\u5EFA\u8BAE\u6309\u5F15\u7528\u987A\u5E8F\u5148\u653E { image } \u518D\u653E { text }\u3002",
      fields: ["messages"],
      enforcedBy: "none",
      evidence: [DASHSCOPE_DOCS.qwenImage]
    }
  ],
  errors: DASHSCOPE_COMMON_ERRORS,
  "x-billing": {
    paid: true,
    unit: "image",
    notes: ["\u6309\u8F93\u51FA\u56FE\u7247\u5F20\u6570\u53CA\u5206\u8FA8\u7387\u6863\u4F4D\u8BA1\u8D39\uFF0C\u8BE6\u89C1 usage.output_image_count / output_image_type"]
  },
  "x-model": QWEN_IMAGE_3_PRO_MODEL
});

// node_modules/@miragari/aigc-capabilities/dist/capabilities/image.wan-2-7-image-pro/capability.js
var WAN_2_7_IMAGE_PRO_MODEL = "wan2.7-image-pro";
var TEST4 = "test/dashscope.test.ts";
var TEXT_ITEM2 = {
  type: "object",
  additionalProperties: false,
  required: ["text"],
  properties: {
    type: { const: "text" },
    text: { type: "string", minLength: 1, description: "\u6587\u672C\u63D0\u793A\u8BCD\u6216\u7F16\u8F91\u6307\u4EE4\u3002" }
  }
};
var IMAGE_ITEM2 = {
  type: "object",
  additionalProperties: false,
  required: ["image"],
  properties: {
    type: { const: "image" },
    image: { type: "string", minLength: 1, description: "\u53C2\u8003\u56FE\u7247\u516C\u7F51 URL \u6216 Base64 data URL\u3002" }
  }
};
var MESSAGE_ITEM2 = {
  type: "object",
  additionalProperties: false,
  required: ["role", "content"],
  properties: {
    role: { const: "user" },
    content: {
      type: "array",
      minItems: 1,
      items: { anyOf: [TEXT_ITEM2, IMAGE_ITEM2] },
      description: "\u5185\u5BB9\u5217\u8868\uFF1A\u53EF\u5305\u542B\u6587\u672C { text } \u4E0E 0 \u6216\u591A\u5F20\u53C2\u8003\u56FE { image }\u3002"
    }
  }
};
var wan27ImagePro = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: "image.wan-2-7-image-pro",
  version: "2",
  status: "stable",
  tags: ["image", "wan", "dashscope", "aliyun"],
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE\u963F\u91CC\u4E91\u767E\u70BC\u5B9E\u6D4B\u901A\u8FC7\uFF1A\u6587\u751F\u56FE\uFF08size=1K\uFF0C\u5B9E\u9645\u8F93\u51FA 1024*1024\u3001n=1\u3001watermark=false\uFF0C\u7EA6 19.9s\uFF09\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4\u975E\u6CD5 size \u8FD4\u56DE InvalidParameter\u3001\u4E0D\u53EF\u4E0B\u8F7D\u53C2\u8003\u56FE\u8FD4\u56DE InvalidParameter + Failed to download image\u3002\u672A\u5B9E\u6D4B\uFF1A\u56FE\u751F\u56FE/\u591A\u56FE\u53C2\u8003\u4ED8\u8D39\u51FA\u56FE\u3001thinking_mode=true\u30012K/4K \u53CA\u81EA\u5B9A\u4E49 width*height\u3001n>1\u3002",
    evidence: [
      "capabilities/image.wan-2-7-image-pro/fixtures/text2image.json",
      "capabilities/image.wan-2-7-image-pro/fixtures/error-invalid-image.json",
      TEST4
    ]
  },
  description: "\u901A\u4E49\u4E07\u76F8 2.7 Image Pro\uFF08\u963F\u91CC\u4E91\u767E\u70BC DashScope \u5B98\u65B9\u76F4\u8FDE\uFF09\uFF1A\u652F\u6301\u6587\u751F\u56FE\u3001\u591A\u56FE\u53C2\u8003\u7F16\u8F91\u4E0E\u601D\u8003\u6A21\u5F0F\uFF08thinking_mode\uFF09\uFF0C\u652F\u6301 1K/2K/4K \u6863\u4F4D\u6216 width*height \u5C3A\u5BF8\u3002\u540C\u6B65\u8FD4\u56DE\u56FE\u7247\u4E0B\u8F7D\u94FE\u63A5\uFF0824 \u5C0F\u65F6\u6709\u6548\uFF0C\u8BF7\u53CA\u65F6\u8F6C\u5B58\uFF09\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: DASHSCOPE_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "\u963F\u91CC\u4E91\u767E\u70BC DashScope API \u7684 base URL\uFF08\u542B /api/v1\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF09\u3002"
    }
  },
  secrets: {
    DASHSCOPE_API_KEY: { description: "\u963F\u91CC\u4E91\u767E\u70BC DashScope API Key\uFF08Bearer token\uFF09\u3002" }
  },
  input: {
    type: "object",
    required: ["messages"],
    properties: {
      messages: {
        type: "array",
        minItems: 1,
        maxItems: 1,
        items: MESSAGE_ITEM2,
        description: "\u5355\u8F6E\u7528\u6237\u6D88\u606F\u5217\u8868\uFF08\u542B\u63D0\u793A\u8BCD\u4E0E\u53EF\u9009\u53C2\u8003\u56FE\uFF09\u3002"
      },
      size: {
        type: "string",
        pattern: "^(1K|2K|4K|[1-9][0-9]{2,3}\\*[1-9][0-9]{2,3})$",
        description: "\u8F93\u51FA\u5C3A\u5BF8\uFF1A\u6863\u4F4D `1K` / `2K` / `4K`\uFF0C\u6216 `\u5BBD*\u9AD8`\uFF08\u661F\u53F7\u5206\u9694\uFF0C\u5982 `2048*2048`\uFF09\u3002"
      },
      n: {
        type: "integer",
        minimum: 1,
        maximum: 4,
        description: "\u751F\u6210\u5F20\u6570 1\u20134\uFF0C\u7F3A\u7701 1\u3002"
      },
      thinking_mode: {
        type: "boolean",
        description: "\u662F\u5426\u5F00\u542F\u63A8\u7406\u601D\u8003\u6A21\u5F0F\uFF08\u63D0\u5347\u590D\u6742\u6307\u4EE4\u7406\u89E3\uFF0C\u8017\u65F6\u7565\u589E\uFF09\u3002"
      },
      watermark: {
        type: "boolean",
        default: false,
        description: "\u662F\u5426\u6DFB\u52A0\u6C34\u5370\uFF0C\u672C\u5B9A\u4E49\u7F3A\u7701 false\u3002"
      },
      seed: {
        type: "integer",
        minimum: 0,
        maximum: 2147483647,
        description: "\u968F\u673A\u79CD\u5B50\uFF080\u20132147483647\uFF09\u3002"
      }
    }
  },
  output: dashScopeImageOutput,
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: `{{config.BASE_URL}}${DASHSCOPE_MULTIMODAL_PATH}`,
      headers: { Authorization: "Bearer {{secret.DASHSCOPE_API_KEY}}" },
      body: {
        model: WAN_2_7_IMAGE_PRO_MODEL,
        input: { messages: "{{input.messages}}" },
        parameters: {
          size: "{{input.size?}}",
          n: "{{input.n?}}",
          thinking_mode: "{{input.thinking_mode?}}",
          watermark: "{{input.watermark?}}",
          seed: "{{input.seed?}}"
        }
      }
    }
  },
  completion: { mode: "sync" },
  policy: {
    idempotent: false,
    submitTimeoutMs: 18e4,
    deadlineMs: 2e5,
    maxSubmitAttempts: 3
  },
  rules: [
    {
      text: "size \u652F\u6301\u6863\u4F4D 1K / 2K / 4K \u6216\u661F\u53F7\u5206\u9694\u7684 width*height\uFF08\u4E0D\u80FD\u4F7F\u7528 x\uFF09\u3002\u5B9E\u6D4B 1K \u8F93\u51FA 1024*1024\u3002",
      fields: ["size"],
      enforcedBy: "sdk",
      verified: "2026-12-03",
      evidence: [DASHSCOPE_DOCS.wanImage, "capabilities/image.wan-2-7-image-pro/fixtures/text2image.json", TEST4]
    }
  ],
  errors: DASHSCOPE_COMMON_ERRORS,
  "x-billing": {
    paid: true,
    unit: "image",
    notes: ["\u6309\u5F20\u8BA1\u8D39\uFF0C\u8BE6\u89C1 usage.image_count \u4E0E usage.size"]
  },
  "x-model": WAN_2_7_IMAGE_PRO_MODEL
});

// node_modules/@miragari/aigc-capabilities/dist/capabilities/video.wan-2-7-t2v/capability.js
var WAN_2_7_T2V_MODEL = "wan2.7-t2v";
var DASHSCOPE_VIDEO_PATH = "/services/aigc/video-generation/video-synthesis";
var TEST5 = "test/dashscope.test.ts";
var wan27T2v = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: "video.wan-2-7-t2v",
  version: "2",
  status: "stable",
  tags: ["video", "wan", "dashscope", "aliyun"],
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE\u963F\u91CC\u4E91\u767E\u70BC\u5B9E\u6D4B\u901A\u8FC7\uFF1Awan2.7-t2v\uFF08resolution=720P\u3001ratio=16:9\u3001duration=5\u3001audio=false\u3001prompt_extend=false\uFF0C\u7EA6 84s \u5B8C\u6210\uFF0Cusage.SR=720\u3001ratio=16:9\uFF09\uFF1B\u5F02\u6B65\u63A2\u6D4B\u786E\u8BA4 duration \u8303\u56F4 2\u201315 \u79D2\u3002\u672A\u5B9E\u6D4B\uFF1A1080P\u3001\u5176\u4ED6\u6BD4\u4F8B\u3001audio=true\u3001audio_url\u3001shot_type=multi\u3001prompt_extend=true\u3002",
    evidence: [
      "capabilities/video.wan-2-7-t2v/fixtures/poll-succeeded.json",
      TEST5
    ]
  },
  description: "\u901A\u4E49\u4E07\u76F8 2.7 \u6587\u751F\u89C6\u9891\uFF08\u963F\u91CC\u4E91\u767E\u70BC DashScope \u5B98\u65B9\u76F4\u8FDE\uFF09\uFF1A\u6839\u636E\u63D0\u793A\u8BCD\u751F\u6210 720P/1080P\u30012\u201315 \u79D2\u89C6\u9891\uFF0C\u652F\u6301 ratio \u6BD4\u4F8B\u3001\u540C\u6B65\u97F3\u9891\u4E0E\u591A\u955C\u5934\u53D9\u4E8B\u3002\u5F02\u6B65\u4EFB\u52A1\uFF08\u63D0\u4EA4\u5E26 X-DashScope-Async: enable\uFF0C\u8F6E\u8BE2 GET /tasks/{id}\uFF09\uFF1B\u89C6\u9891\u94FE\u63A5 24 \u5C0F\u65F6\u6709\u6548\uFF0C\u8BF7\u53CA\u65F6\u8F6C\u5B58\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: DASHSCOPE_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "\u963F\u91CC\u4E91\u767E\u70BC DashScope API \u7684 base URL\uFF08\u542B /api/v1\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF09\u3002"
    }
  },
  secrets: {
    DASHSCOPE_API_KEY: { description: "\u963F\u91CC\u4E91\u767E\u70BC DashScope API Key\uFF08Bearer token\uFF09\u3002" }
  },
  input: {
    type: "object",
    required: ["prompt"],
    properties: {
      prompt: { type: "string", minLength: 1, description: "\u89C6\u9891\u753B\u9762\u4E0E\u8FD0\u52A8\u63CF\u8FF0\uFF08\u5FC5\u586B\uFF09\u3002" },
      negative_prompt: { type: "string", description: "\u53CD\u5411\u63D0\u793A\u8BCD\uFF08\u53EF\u9009\uFF09\u3002" },
      audio_url: { type: "string", minLength: 1, description: "\u53EF\u9009\u53C2\u8003\u97F3\u9891\u516C\u7F51 URL\u3002" },
      resolution: {
        type: "string",
        enum: ["720P", "1080P"],
        default: "720P",
        description: "\u8F93\u51FA\u5206\u8FA8\u7387\u6863\u4F4D\uFF1A720P \u6216 1080P\uFF0C\u7F3A\u7701 720P\u3002"
      },
      ratio: {
        type: "string",
        enum: ["16:9", "9:16", "1:1", "4:3", "3:4"],
        default: "16:9",
        description: "\u753B\u5E45\u6BD4\u4F8B\uFF0C\u7F3A\u7701 16:9\u3002"
      },
      duration: {
        type: "integer",
        minimum: 2,
        maximum: 15,
        default: 5,
        description: "\u89C6\u9891\u65F6\u957F 2\u201315 \u79D2\uFF0C\u7F3A\u7701 5\u3002"
      },
      audio: { type: "boolean", description: "\u662F\u5426\u751F\u6210\u540C\u6B65\u97F3\u9891\u3002" },
      prompt_extend: { type: "boolean", default: true, description: "\u662F\u5426\u542F\u7528\u667A\u80FD\u63D0\u793A\u8BCD\u6539\u5199\uFF0C\u7F3A\u7701 true\u3002" },
      shot_type: {
        type: "string",
        enum: ["single", "multi"],
        description: "\u955C\u5934\u6A21\u5F0F\uFF1Asingle\uFF08\u5355\u955C\u5934\uFF09\u6216 multi\uFF08\u591A\u955C\u5934\u53D9\u4E8B\uFF0C\u9700 prompt_extend=true\uFF09\u3002"
      },
      watermark: { type: "boolean", default: false, description: "\u662F\u5426\u6DFB\u52A0\u6C34\u5370\uFF0C\u672C\u5B9A\u4E49\u7F3A\u7701 false\u3002" },
      seed: { type: "integer", minimum: 0, maximum: 2147483647, description: "\u968F\u673A\u79CD\u5B50\uFF080\u20132147483647\uFF09\u3002" }
    }
  },
  output: videoOutput,
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: `{{config.BASE_URL}}${DASHSCOPE_VIDEO_PATH}`,
      headers: {
        Authorization: "Bearer {{secret.DASHSCOPE_API_KEY}}",
        "X-DashScope-Async": "enable"
      },
      body: {
        model: WAN_2_7_T2V_MODEL,
        input: {
          prompt: "{{input.prompt}}",
          negative_prompt: "{{input.negative_prompt?}}",
          audio_url: "{{input.audio_url?}}"
        },
        parameters: {
          resolution: "{{input.resolution?}}",
          ratio: "{{input.ratio?}}",
          duration: "{{input.duration?}}",
          audio: "{{input.audio?}}",
          prompt_extend: "{{input.prompt_extend?}}",
          shot_type: "{{input.shot_type?}}",
          watermark: "{{input.watermark?}}",
          seed: "{{input.seed?}}"
        }
      }
    },
    poll: {
      method: "GET",
      url: "{{config.BASE_URL}}/tasks/{{remoteId}}",
      headers: { Authorization: "Bearer {{secret.DASHSCOPE_API_KEY}}" },
      intervalMs: 1e4,
      backoff: 1.5,
      maxIntervalMs: 6e4
    }
  },
  completion: {
    mode: "poll",
    remoteId: "$.output.task_id",
    status: {
      path: "$.output.task_status",
      map: {
        PENDING: "running",
        RUNNING: "running",
        SUCCEEDED: "succeeded",
        FAILED: "failed",
        CANCELED: "failed",
        UNKNOWN: "failed"
      }
    },
    result: {
      video_url: "$.output.video_url",
      orig_prompt: "$.output.orig_prompt",
      actual_prompt: "$.output.actual_prompt",
      usage: "$.usage"
    },
    error: "$.output.message"
  },
  policy: {
    idempotent: false,
    submitTimeoutMs: 6e4,
    pollTimeoutMs: 3e4,
    deadlineMs: 30 * 6e4
  },
  rules: [
    {
      text: "wan2.7-t2v \u4F7F\u7528 resolution\uFF08720P/1080P\uFF09+ ratio \u63A7\u5236\u753B\u5E45\uFF0Cduration \u4E3A 2\u201315 \u79D2\uFF1B\u90E8\u5206\u53C2\u6570\u9519\u8BEF\u5728 DashScope \u5F02\u6B65\u9636\u6BB5\u624D\u4F1A\u5931\u8D25\uFF0C\u7531 SDK \u5728\u63D0\u4EA4\u524D\u9884\u68C0\u62E6\u622A\u3002",
      fields: ["resolution", "ratio", "duration"],
      enforcedBy: "sdk",
      verified: "2026-12-03",
      evidence: [DASHSCOPE_DOCS.wanVideo, "capabilities/video.wan-2-7-t2v/fixtures/poll-succeeded.json", TEST5]
    }
  ],
  errors: DASHSCOPE_COMMON_ERRORS,
  "x-billing": {
    paid: true,
    unit: "second",
    notes: ["\u6309\u5206\u8FA8\u7387\u6863\u4F4D\u4E0E\u8F93\u51FA\u65F6\u957F\u8BA1\u8D39\uFF0C\u8BE6\u89C1 usage \u5B57\u6BB5"]
  },
  "x-model": WAN_2_7_T2V_MODEL
});

// node_modules/@miragari/aigc-capabilities/dist/capabilities/video.wan-2-7-i2v/capability.js
var WAN_2_7_I2V_MODEL = "wan2.7-i2v";
var TEST6 = "test/dashscope.test.ts";
var MEDIA_ITEM = {
  type: "object",
  additionalProperties: false,
  required: ["type", "url"],
  properties: {
    type: {
      type: "string",
      enum: ["first_frame", "last_frame", "driving_audio"],
      description: "\u7D20\u6750\u7C7B\u578B\uFF1Afirst_frame\uFF08\u9996\u5E27\u56FE\uFF09\u3001last_frame\uFF08\u5C3E\u5E27\u56FE\uFF09\u6216 driving_audio\uFF08\u9A71\u52A8\u97F3\u9891\uFF09\u3002"
    },
    url: {
      type: "string",
      minLength: 1,
      description: "\u7D20\u6750\u516C\u7F51 URL \u6216\u56FE\u7247 Base64 data URL\u3002"
    }
  }
};
var wan27I2v = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: "video.wan-2-7-i2v",
  version: "2",
  status: "stable",
  tags: ["video", "wan", "dashscope", "aliyun"],
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE\u963F\u91CC\u4E91\u767E\u70BC\u5B9E\u6D4B\u901A\u8FC7\uFF1Awan2.7-i2v\uFF08input.media=[{type:'first_frame', url: dataUrl}]\u3001resolution=720P\u3001duration=5\u3001audio=false\u3001prompt_extend=false\uFF0C\u7EA6 181s \u5B8C\u6210\uFF0Cusage.SR=720\uFF09\uFF1B\u5F02\u6B65\u63A2\u6D4B\u786E\u8BA4 duration \u8303\u56F4 2\u201315 \u79D2\u3002\u672A\u5B9E\u6D4B\uFF1Alast_frame \u9996\u5C3E\u5E27\u3001driving_audio\u30011080P\u3001audio=true\u3001shot_type=multi\u3002",
    evidence: [
      "capabilities/video.wan-2-7-i2v/fixtures/poll-succeeded.json",
      TEST6
    ]
  },
  description: "\u901A\u4E49\u4E07\u76F8 2.7 \u56FE\u751F\u89C6\u9891\uFF08\u963F\u91CC\u4E91\u767E\u70BC DashScope \u5B98\u65B9\u76F4\u8FDE\uFF09\uFF1A\u901A\u8FC7 input.media \u4F20\u5165\u9996\u5E27\uFF08\u53CA\u53EF\u9009\u5C3E\u5E27\u3001\u9A71\u52A8\u97F3\u9891\uFF09\u751F\u6210 720P/1080P\u30012\u201315 \u79D2\u89C6\u9891\u3002\u5F02\u6B65\u4EFB\u52A1\uFF08\u63D0\u4EA4\u5E26 X-DashScope-Async: enable\uFF0C\u8F6E\u8BE2 GET /tasks/{id}\uFF09\uFF1B\u89C6\u9891\u94FE\u63A5 24 \u5C0F\u65F6\u6709\u6548\uFF0C\u8BF7\u53CA\u65F6\u8F6C\u5B58\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: DASHSCOPE_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "\u963F\u91CC\u4E91\u767E\u70BC DashScope API \u7684 base URL\uFF08\u542B /api/v1\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF09\u3002"
    }
  },
  secrets: {
    DASHSCOPE_API_KEY: { description: "\u963F\u91CC\u4E91\u767E\u70BC DashScope API Key\uFF08Bearer token\uFF09\u3002" }
  },
  input: {
    type: "object",
    required: ["media"],
    properties: {
      media: {
        type: "array",
        minItems: 1,
        maxItems: 3,
        items: MEDIA_ITEM,
        description: "\u8F93\u5165\u7D20\u6750\u5217\u8868\uFF08\u81F3\u5C11\u5305\u542B 1 \u4E2A first_frame\uFF0C\u53EF\u9009\u8FFD\u52A0 last_frame \u4E0E driving_audio\uFF09\u3002"
      },
      prompt: { type: "string", description: "\u753B\u9762\u8FD0\u52A8\u4E0E\u955C\u5934\u63CF\u8FF0\uFF08\u53EF\u9009\uFF09\u3002" },
      negative_prompt: { type: "string", description: "\u53CD\u5411\u63D0\u793A\u8BCD\uFF08\u53EF\u9009\uFF09\u3002" },
      resolution: {
        type: "string",
        enum: ["720P", "1080P"],
        default: "720P",
        description: "\u8F93\u51FA\u5206\u8FA8\u7387\u6863\u4F4D\uFF1A720P \u6216 1080P\uFF0C\u7F3A\u7701 720P\uFF08\u753B\u5E45\u81EA\u52A8\u8DDF\u968F\u9996\u5E27\u56FE\uFF09\u3002"
      },
      duration: {
        type: "integer",
        minimum: 2,
        maximum: 15,
        default: 5,
        description: "\u89C6\u9891\u65F6\u957F 2\u201315 \u79D2\uFF0C\u7F3A\u7701 5\u3002"
      },
      audio: { type: "boolean", description: "\u662F\u5426\u751F\u6210\u540C\u6B65\u97F3\u9891\u3002" },
      prompt_extend: { type: "boolean", default: true, description: "\u662F\u5426\u542F\u7528\u667A\u80FD\u63D0\u793A\u8BCD\u6539\u5199\uFF0C\u7F3A\u7701 true\u3002" },
      shot_type: {
        type: "string",
        enum: ["single", "multi"],
        description: "\u955C\u5934\u6A21\u5F0F\uFF1Asingle\uFF08\u5355\u955C\u5934\uFF09\u6216 multi\uFF08\u591A\u955C\u5934\u53D9\u4E8B\uFF0C\u9700 prompt_extend=true\uFF09\u3002"
      },
      watermark: { type: "boolean", default: false, description: "\u662F\u5426\u6DFB\u52A0\u6C34\u5370\uFF0C\u672C\u5B9A\u4E49\u7F3A\u7701 false\u3002" },
      seed: { type: "integer", minimum: 0, maximum: 2147483647, description: "\u968F\u673A\u79CD\u5B50\uFF080\u20132147483647\uFF09\u3002" }
    }
  },
  scenarios: {
    first_frame: {
      summary: "\u9996\u5E27\u56FE\u751F\u89C6\u9891\uFF1A\u63D0\u4F9B 1 \u5F20\u9996\u5E27\u56FE\uFF08\u53EF\u9009 1 \u6BB5\u9A71\u52A8\u97F3\u9891\uFF09\u751F\u6210\u89C6\u9891\u3002",
      when: "\u4ECE\u6307\u5B9A\u9996\u5E27\u56FE\u7247\u8D77\u62CD\u751F\u6210\u52A8\u6001\u89C6\u9891\u65F6\u7528\u3002",
      input: {
        required: ["media"],
        properties: {
          media: {
            type: "array",
            minItems: 1,
            maxItems: 2,
            items: MEDIA_ITEM,
            description: "1 \u4E2A first_frame \u56FE\u7247\uFF0C\u53EF\u9009\u8FFD\u52A0 1 \u4E2A driving_audio\u3002"
          }
        }
      },
      checks: [
        { kind: "count", field: "media", where: { type: "first_frame" }, min: 1, max: 1, label: "first_frame images" },
        { kind: "count", field: "media", where: { type: "last_frame" }, max: 0, label: "last_frame images" },
        { kind: "count", field: "media", where: { type: "driving_audio" }, max: 1, label: "driving_audio clips" }
      ],
      example: {
        media: [{ type: "first_frame", url: "https://example.com/first.png" }],
        prompt: "\u67D4\u548C\u5149\u6655\u7F13\u7F13\u6D41\u52A8",
        resolution: "720P",
        duration: 5
      }
    },
    first_last_frame: {
      summary: "\u9996\u5C3E\u5E27\u56FE\u751F\u89C6\u9891\uFF1A\u63D0\u4F9B\u9996\u5E27\u56FE\u4E0E\u5C3E\u5E27\u56FE\uFF08\u53EF\u9009 1 \u6BB5\u9A71\u52A8\u97F3\u9891\uFF09\u63A7\u5236\u8D77\u6B62\u753B\u9762\u3002",
      when: "\u9700\u8981\u7CBE\u51C6\u63A7\u5236\u89C6\u9891\u9996\u5E27\u4E0E\u5C3E\u5E27\u8FC7\u6E21\u65F6\u7528\u3002",
      input: {
        required: ["media"],
        properties: {
          media: {
            type: "array",
            minItems: 2,
            maxItems: 3,
            items: MEDIA_ITEM,
            description: "1 \u4E2A first_frame + 1 \u4E2A last_frame\uFF0C\u53EF\u9009\u8FFD\u52A0 1 \u4E2A driving_audio\u3002"
          }
        }
      },
      checks: [
        { kind: "count", field: "media", where: { type: "first_frame" }, min: 1, max: 1, label: "first_frame images" },
        { kind: "count", field: "media", where: { type: "last_frame" }, min: 1, max: 1, label: "last_frame images" },
        { kind: "count", field: "media", where: { type: "driving_audio" }, max: 1, label: "driving_audio clips" }
      ],
      example: {
        media: [
          { type: "first_frame", url: "https://example.com/first.png" },
          { type: "last_frame", url: "https://example.com/last.png" }
        ],
        prompt: "\u5E73\u6ED1\u8FC7\u6E21\u5230\u76EE\u6807\u753B\u9762",
        resolution: "720P",
        duration: 5
      }
    }
  },
  output: videoOutput,
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: `{{config.BASE_URL}}${DASHSCOPE_VIDEO_PATH}`,
      headers: {
        Authorization: "Bearer {{secret.DASHSCOPE_API_KEY}}",
        "X-DashScope-Async": "enable"
      },
      body: {
        model: WAN_2_7_I2V_MODEL,
        input: {
          media: "{{input.media}}",
          prompt: "{{input.prompt?}}",
          negative_prompt: "{{input.negative_prompt?}}"
        },
        parameters: {
          resolution: "{{input.resolution?}}",
          duration: "{{input.duration?}}",
          audio: "{{input.audio?}}",
          prompt_extend: "{{input.prompt_extend?}}",
          shot_type: "{{input.shot_type?}}",
          watermark: "{{input.watermark?}}",
          seed: "{{input.seed?}}"
        }
      }
    },
    poll: {
      method: "GET",
      url: "{{config.BASE_URL}}/tasks/{{remoteId}}",
      headers: { Authorization: "Bearer {{secret.DASHSCOPE_API_KEY}}" },
      intervalMs: 1e4,
      backoff: 1.5,
      maxIntervalMs: 6e4
    }
  },
  completion: {
    mode: "poll",
    remoteId: "$.output.task_id",
    status: {
      path: "$.output.task_status",
      map: {
        PENDING: "running",
        RUNNING: "running",
        SUCCEEDED: "succeeded",
        FAILED: "failed",
        CANCELED: "failed",
        UNKNOWN: "failed"
      }
    },
    result: {
      video_url: "$.output.video_url",
      orig_prompt: "$.output.orig_prompt",
      actual_prompt: "$.output.actual_prompt",
      usage: "$.usage"
    },
    error: "$.output.message"
  },
  policy: {
    idempotent: false,
    submitTimeoutMs: 6e4,
    pollTimeoutMs: 3e4,
    deadlineMs: 30 * 6e4
  },
  rules: [
    {
      text: "wan2.7-i2v \u4F7F\u7528 input.media \u6570\u7EC4\uFF0C\u5FC5\u987B\u6070\u597D\u5305\u542B 1 \u4E2A first_frame\uFF0C\u53EF\u9009\u6700\u591A 1 \u4E2A last_frame \u548C 1 \u4E2A driving_audio\uFF08\u7531 SDK count \u68C0\u67E5\u62E6\u622A\uFF09\u3002",
      fields: ["media"],
      enforcedBy: "sdk",
      verified: "2026-12-03",
      evidence: [DASHSCOPE_DOCS.wanI2v, "capabilities/video.wan-2-7-i2v/fixtures/poll-succeeded.json", TEST6]
    }
  ],
  errors: DASHSCOPE_COMMON_ERRORS,
  "x-billing": {
    paid: true,
    unit: "second",
    notes: ["\u6309\u5206\u8FA8\u7387\u6863\u4F4D\u4E0E\u8F93\u51FA\u65F6\u957F\u8BA1\u8D39\uFF0C\u8BE6\u89C1 usage \u5B57\u6BB5"]
  },
  "x-model": WAN_2_7_I2V_MODEL
});

// node_modules/@miragari/aigc-capabilities/dist/capabilities/video.kling-v3/capability.js
var KLING_BASE_URL = "https://api-singapore.klingai.com";
var KLING_V3_MODEL = "kling-v3";
var DOC_URL = "https://app.klingai.com/global/dev/document-api/apiReference/model/textToVideo";
var TEST7 = "test/kling.test.ts";
var DURATIONS2 = ["3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15"];
var klingV3 = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: "video.kling-v3",
  version: "2",
  status: "stable",
  tags: ["video", "kling", "kuaishou"],
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE\u53EF\u7075\u65B0\u52A0\u5761\u8282\u70B9\uFF08api-singapore.klingai.com\uFF09\u5B9E\u6D4B\u901A\u8FC7\uFF1Atext \u573A\u666F\uFF08kling-v3\u30013s\u300116:9\u3001mode=std\u3001sound=off\uFF0C\u7EA6 178s \u5B8C\u6210\uFF0C\u8FD4\u56DE videos[].url \u4E0E final_balance_deduction\uFF09\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4 duration\uFF083\u201315\uFF09\u3001mode\uFF08std/pro/master/4k\uFF09\u3001aspect_ratio\uFF0816:9/9:16/1:1\uFF09\u3001sound\uFF08on/off\uFF09\u8FB9\u754C\u4EE5\u53CA image \u573A\u666F\u4E0D\u53EF\u4E0B\u8F7D\u56FE\u7247\u7684\u5F02\u6B65 failed \u884C\u4E3A\uFF08\u4E0D\u6263\u8D39\uFF09\u3002\u672A\u5B9E\u6D4B\uFF1Aimage \u573A\u666F\u4ED8\u8D39\u51FA\u7247\u3001pro/master/4k\u3001sound=on\u3001camera_control\u3002",
    evidence: [
      "capabilities/video.kling-v3/fixtures/poll-succeeded.json",
      "capabilities/video.kling-v3/fixtures/poll-failed.json",
      TEST7
    ]
  },
  description: "\u53EF\u7075 Kling V3 \u89C6\u9891\u751F\u6210\uFF08\u5B98\u65B9\u76F4\u8FDE\uFF09\uFF1A\u652F\u6301\u6587\u751F\u89C6\u9891\uFF08text\uFF09\u4E0E\u56FE\u751F/\u9996\u5C3E\u5E27\u89C6\u9891\uFF08image\uFF09\uFF0C\u65F6\u957F 3\u201315 \u79D2\uFF0C\u652F\u6301 std/pro/master/4k \u6A21\u5F0F\u4E0E\u539F\u751F\u58F0\u97F3\uFF08sound\uFF09\u3002\u5F02\u6B65\u4EFB\u52A1\uFF1B\u9274\u6743\u4F7F\u7528\u7531 AccessKey + SecretKey \u6309 HS256 \u7B7E\u53D1\u7684\u77ED\u671F JWT\uFF08KLING_TOKEN\uFF09\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: KLING_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "\u53EF\u7075 API \u7684 base URL\uFF08\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF0C\u9ED8\u8BA4\u65B0\u52A0\u5761\u8282\u70B9 https://api-singapore.klingai.com\uFF0C\u5317\u4EAC\u8282\u70B9\u53EF\u8986\u76D6\u4E3A https://api-beijing.klingai.com\uFF09\u3002"
    }
  },
  secrets: {
    KLING_TOKEN: {
      description: "\u53EF\u7075 API \u7684 HS256 JWT Bearer Token\uFF08\u7531 AccessKey \u4F5C\u4E3A iss\u3001SecretKey \u4F5C\u4E3A\u5BC6\u94A5\u7B7E\u53D1\uFF0C\u5EFA\u8BAE\u901A\u8FC7\u51FD\u6570\u5F0F SecretProvider \u52A8\u6001\u751F\u6210\uFF09\u3002"
    }
  },
  input: {
    type: "object",
    properties: {
      negative_prompt: { type: "string", maxLength: 2500, description: "\u8D1F\u5411\u63D0\u793A\u8BCD\uFF08\u4E0D\u5E0C\u671B\u51FA\u73B0\u7684\u753B\u9762\u5143\u7D20\uFF09\u3002" },
      duration: {
        type: "string",
        enum: DURATIONS2,
        default: "5",
        description: '\u89C6\u9891\u65F6\u957F\uFF08\u79D2\uFF0C\u5B57\u7B26\u4E32\u5F62\u5F0F "3"\u2013"15"\uFF09\uFF0C\u7F3A\u7701 "5"\u3002'
      },
      mode: {
        type: "string",
        enum: ["std", "pro", "master", "4k"],
        default: "std",
        description: "\u751F\u6210\u6A21\u5F0F\uFF1Astd\uFF08\u6807\u51C6\uFF09\u3001pro\uFF08\u9AD8\u54C1\u8D28\uFF09\u3001master\u30014k\uFF0C\u7F3A\u7701 std\u3002"
      },
      sound: {
        type: "string",
        enum: ["on", "off"],
        description: '\u662F\u5426\u751F\u6210\u539F\u751F\u540C\u6B65\u97F3\u9891\uFF1A"on" \u6216 "off"\u3002'
      },
      cfg_scale: {
        type: "number",
        minimum: 0,
        maximum: 1,
        description: "\u63D0\u793A\u8BCD\u9075\u5FAA\u5EA6\uFF080\u20131\uFF0C\u5B98\u65B9\u7F3A\u7701 0.5\uFF1B\u90E8\u5206\u9AD8\u9636\u6A21\u5F0F\u4E0D\u652F\u6301\u8C03\u8282\uFF09\u3002"
      },
      camera_control: {
        type: "object",
        description: "\u53EF\u9009\u8FD0\u955C\u63A7\u5236\u914D\u7F6E\uFF08\u900F\u4F20\u53EF\u7075\u5B98\u65B9 camera_control \u7ED3\u6784\uFF09\u3002",
        additionalProperties: true
      },
      external_task_id: {
        type: "string",
        minLength: 1,
        maxLength: 128,
        description: "\u8C03\u7528\u65B9\u81EA\u5B9A\u4E49\u4EFB\u52A1 ID\uFF08\u53EF\u7528\u4E8E\u5BF9\u8D26\u53BB\u91CD\uFF09\u3002"
      },
      callback_url: {
        type: "string",
        pattern: "^https?://",
        description: "\u53EF\u9009\u4EFB\u52A1\u72B6\u6001\u53D8\u66F4\u56DE\u8C03\u5730\u5740\u3002"
      }
    }
  },
  scenarios: {
    text: {
      summary: "\u6587\u751F\u89C6\u9891\uFF08POST /v1/videos/text2video\uFF09\u3002",
      when: "\u65E0\u53C2\u8003\u56FE\u3001\u4EC5\u51ED\u63D0\u793A\u8BCD\u751F\u6210\u89C6\u9891\u65F6\u7528\uFF1B\u6709\u9996\u5E27/\u9996\u5C3E\u5E27\u56FE\u65F6\u7528 image \u573A\u666F\u3002",
      fixed: { _endpoint: "text2video" },
      input: {
        required: ["prompt"],
        properties: {
          prompt: { type: "string", minLength: 1, maxLength: 2500, description: "\u6B63\u5411\u63D0\u793A\u8BCD\uFF08\u5FC5\u586B\uFF0C\u22642500 \u5B57\u7B26\uFF09\u3002" },
          aspect_ratio: {
            type: "string",
            enum: ["16:9", "9:16", "1:1"],
            default: "16:9",
            description: "\u8F93\u51FA\u5BBD\u9AD8\u6BD4\uFF1A16:9 / 9:16 / 1:1\uFF0C\u7F3A\u7701 16:9\u3002"
          }
        }
      },
      example: {
        prompt: "A paper boat gently floating on calm water at sunrise, static camera",
        duration: "5",
        aspect_ratio: "16:9",
        mode: "std",
        sound: "off"
      }
    },
    image: {
      summary: "\u56FE\u751F\u89C6\u9891 / \u9996\u5C3E\u5E27\uFF08POST /v1/videos/image2video\uFF09\u3002",
      when: "\u6307\u5B9A\u9996\u5E27\u56FE\uFF08\u53CA\u53EF\u9009\u5C3E\u5E27\u56FE image_tail\uFF09\u751F\u6210\u89C6\u9891\u65F6\u7528\u3002",
      fixed: { _endpoint: "image2video" },
      input: {
        required: ["image"],
        properties: {
          image: { type: "string", minLength: 1, description: "\u9996\u5E27\u56FE\u7247\u516C\u7F51 URL \u6216\u7EAF Base64\uFF08\u5FC5\u586B\uFF09\u3002" },
          image_tail: { type: "string", minLength: 1, description: "\u53EF\u9009\u5C3E\u5E27\u56FE\u7247\u516C\u7F51 URL \u6216\u7EAF Base64\u3002" },
          prompt: { type: "string", maxLength: 2500, description: "\u955C\u5934\u4E0E\u52A8\u4F5C\u63CF\u8FF0\uFF08\u53EF\u9009\uFF0C\u22642500 \u5B57\u7B26\uFF09\u3002" }
        }
      },
      example: {
        image: "https://example.com/first-frame.png",
        prompt: "\u955C\u5934\u7F13\u7F13\u63A8\u8FDB\uFF0C\u6C34\u6CE2\u8F7B\u8361",
        duration: "5",
        mode: "std"
      }
    }
  },
  output: klingOutput,
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: "{{config.BASE_URL}}/v1/videos/{{input._endpoint}}",
      headers: { Authorization: "Bearer {{secret.KLING_TOKEN}}" },
      body: {
        model_name: KLING_V3_MODEL,
        prompt: "{{input.prompt?}}",
        negative_prompt: "{{input.negative_prompt?}}",
        image: "{{input.image?}}",
        image_tail: "{{input.image_tail?}}",
        duration: "{{input.duration?}}",
        aspect_ratio: "{{input.aspect_ratio?}}",
        mode: "{{input.mode?}}",
        sound: "{{input.sound?}}",
        cfg_scale: "{{input.cfg_scale?}}",
        camera_control: "{{input.camera_control?}}",
        external_task_id: "{{input.external_task_id?}}",
        callback_url: "{{input.callback_url?}}"
      }
    },
    poll: {
      method: "GET",
      url: "{{config.BASE_URL}}/v1/videos/{{input._endpoint}}/{{remoteId}}",
      headers: { Authorization: "Bearer {{secret.KLING_TOKEN}}" },
      intervalMs: 1e4,
      backoff: 1.5,
      maxIntervalMs: 6e4
    }
  },
  completion: {
    mode: "poll",
    remoteId: "$.data.task_id",
    status: {
      path: "$.data.task_status",
      map: {
        submitted: "running",
        processing: "running",
        succeed: "succeeded",
        failed: "failed"
      }
    },
    result: {
      videos: "$.data.task_result.videos",
      final_unit_deduction: "$.data.final_unit_deduction",
      final_balance_deduction: "$.data.final_balance_deduction"
    },
    error: "$.data.task_status_msg"
  },
  policy: {
    idempotent: false,
    submitTimeoutMs: 6e4,
    pollTimeoutMs: 3e4,
    deadlineMs: 30 * 6e4
  },
  rules: [
    {
      text: 'duration \u4EC5\u652F\u6301 "3"\u2013"15" \u79D2\uFF0Cmode \u4EC5\u652F\u6301 std/pro/master/4k\uFF0Caspect_ratio \u4EC5\u652F\u6301 16:9/9:16/1:1\uFF0Csound \u4EC5\u652F\u6301 on/off\uFF08\u5747\u7531 SDK \u9884\u68C0\u5E76\u901A\u8FC7\u4E0A\u6E38 400 \u63A2\u6D4B\u8BC1\u5B9E\uFF09\u3002',
      fields: ["duration", "mode", "sound"],
      enforcedBy: "sdk",
      verified: "2026-12-03",
      evidence: [DOC_URL, TEST7]
    },
    {
      text: "image \u573A\u666F\u4E0B\u4E0D\u53EF\u8BBF\u95EE\u7684\u56FE\u7247 URL \u4E0D\u4F1A\u5728\u63D0\u4EA4\u65F6\u7ACB\u5373\u62D2\u6536\uFF0C\u800C\u662F\u53D7\u7406\u540E\u5F02\u6B65\u53D8\u4E3A failed\uFF08task_status_msg \u63D0\u793A\u83B7\u53D6\u6587\u4EF6\u5931\u8D25\uFF0C\u5B9E\u6D4B final_unit_deduction \u4E3A 0 \u4E0D\u6263\u8D39\uFF09\u3002",
      scenarios: ["image"],
      fields: ["image"],
      enforcedBy: "upstream",
      verified: "2026-12-03",
      evidence: [DOC_URL]
    },
    {
      text: "KLING_TOKEN \u4E3A\u77ED\u671F JWT\uFF08\u7EA6 30 \u5206\u949F\u8FC7\u671F\uFF09\uFF0C\u957F\u8017\u65F6\u8F6E\u8BE2\u8BF7\u4F7F\u7528\u51FD\u6570\u5F0F SecretProvider \u52A8\u6001\u7B7E\u53D1\uFF0C\u907F\u514D\u8F6E\u8BE2\u4E2D\u9014 401\u3002",
      enforcedBy: "none",
      evidence: [DOC_URL]
    }
  ],
  errors: [
    { id: "invalid-parameter", match: { status: 400, contains: "1201" }, hint: "\u8BF7\u6C42\u53C2\u6570\u975E\u6CD5\uFF08code 1201\uFF09\uFF1A\u68C0\u67E5 duration\uFF083\u201315\uFF09\u3001mode\u3001aspect_ratio \u6216 sound \u53D6\u503C\u3002", nextAction: "fix_input" },
    { id: "image-fetch-failed", match: { contains: "tried to get the contents of the file" }, hint: "\u53C2\u8003\u56FE\u65E0\u6CD5\u4E0B\u8F7D\uFF1A\u786E\u8BA4 image / image_tail URL \u516C\u7F51\u53EF\u8BBF\u95EE\u6216\u6539\u4F20 Base64\u3002", nextAction: "fix_input" },
    { id: "content-safety", match: { regex: "1301|content.*policy|sensitive|risk" }, hint: "\u8F93\u5165\u6216\u8F93\u51FA\u672A\u901A\u8FC7\u5185\u5BB9\u5B89\u5168\u5BA1\u6838\uFF0C\u8BF7\u4FEE\u6539\u63D0\u793A\u8BCD\u6216\u53C2\u8003\u56FE\u540E\u91CD\u8BD5\u3002", nextAction: "fix_input" },
    { id: "insufficient-balance", match: { regex: "1102|balance|quota|resource pack" }, hint: "\u53EF\u7075\u8D26\u6237\u4F59\u989D\u6216\u8D44\u6E90\u5305\u4E0D\u8DB3\uFF1A\u8BF7\u5148\u5728\u53EF\u7075\u63A7\u5236\u53F0\u5145\u503C/\u8D2D\u4E70\u8D44\u6E90\u5305\u3002", nextAction: "ask_user", retryable: false },
    { id: "rate-limited", match: { status: 429 }, hint: "\u89E6\u53D1\u53EF\u7075\u5E76\u53D1\u6216\u9891\u7387\u9650\u5236\uFF08code 1302/1303\uFF09\u3002SDK \u5DF2\u9000\u907F\u91CD\u8BD5\uFF0C\u4ECD\u5931\u8D25\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", nextAction: "wait" },
    { id: "auth", match: { status: [401, 403] }, hint: "KLING_TOKEN \u65E0\u6548\u6216\u5DF2\u8FC7\u671F\uFF1A\u68C0\u67E5 AccessKey/SecretKey \u53CA JWT \u7B7E\u53D1\u65F6\u95F4\uFF08iat/nbf/exp\uFF09\u3002", nextAction: "ask_user" },
    { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u4EFB\u52A1\u53EF\u80FD\u5DF2\u521B\u5EFA\u5E76\u6263\u8D39\u3002\u4E0D\u8981\u81EA\u52A8\u91CD\u53D1\uFF0C\u8BF7\u901A\u8FC7\u5217\u8868\u63A5\u53E3\u6216\u63A7\u5236\u53F0\u6309 external_task_id \u6838\u5BF9\u540E\u7528 resolve() \u7ED3\u5355\u3002" }
  ],
  "x-billing": {
    paid: true,
    unit: "unit",
    notes: ["\u6309\u6A21\u5F0F\u3001\u65F6\u957F\u548C\u662F\u5426\u751F\u6210\u58F0\u97F3\u6263\u51CF\u8D44\u6E90\u5305\u70B9\u6570\uFF0C\u8BE6\u89C1 final_unit_deduction"]
  },
  "x-model": KLING_V3_MODEL
});

// node_modules/@miragari/aigc-capabilities/dist/capabilities/video.minimax-h3/capability.js
var MINIMAX_BASE_URL = "https://api.minimax.io";
var MINIMAX_H3_MODEL = "MiniMax-H3";
var DOC_URL2 = "https://platform.minimax.io/docs/api-reference/video-generation-t2v";
var TEST8 = "test/minimax.test.ts";
var RATIOS3 = ["16:9", "4:3", "1:1", "3:4", "9:16", "21:9", "adaptive"];
var mediaRef2 = (description) => ({
  type: "object",
  additionalProperties: false,
  required: ["url"],
  properties: { url: { type: "string", minLength: 1, description } }
});
var textItem2 = {
  type: "object",
  additionalProperties: false,
  required: ["type", "text"],
  properties: {
    type: { const: "text" },
    text: { type: "string", minLength: 1, maxLength: 7e3, description: "\u89C6\u9891\u63D0\u793A\u8BCD\uFF08\u22647000 \u5B57\u7B26\uFF1B\u53C2\u8003\u7D20\u6750\u53EF\u7528 @Image1 / @Video1 / @Audio1 \u6307\u4EE3\uFF09\u3002" }
  }
};
var imageItem2 = (roles) => ({
  type: "object",
  additionalProperties: false,
  required: ["type", "image_url", "role"],
  properties: {
    type: { const: "image_url" },
    image_url: mediaRef2("\u56FE\u7247\u516C\u7F51 URL \u6216 Base64 data URL\u3002"),
    role: roles.length === 1 ? { const: roles[0] } : { enum: roles }
  }
});
var videoItem2 = {
  type: "object",
  additionalProperties: false,
  required: ["type", "video_url", "role"],
  properties: {
    type: { const: "video_url" },
    video_url: mediaRef2("\u53C2\u8003\u89C6\u9891\u516C\u7F51 URL\u3002"),
    role: { const: "reference_video" }
  }
};
var audioItem2 = {
  type: "object",
  additionalProperties: false,
  required: ["type", "audio_url", "role"],
  properties: {
    type: { const: "audio_url" },
    audio_url: mediaRef2("\u53C2\u8003\u97F3\u9891\u516C\u7F51 URL\u3002"),
    role: { const: "reference_audio" }
  }
};
var contentArr = (items, minItems, maxItems, description) => ({
  type: "array",
  minItems,
  maxItems,
  items: { anyOf: items },
  description
});
var count2 = (where, min, max, label2) => ({
  kind: "count",
  field: "content",
  where,
  ...min !== void 0 ? { min } : {},
  ...max !== void 0 ? { max } : {},
  label: label2
});
var minimaxH3 = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: "video.minimax-h3",
  version: "2",
  status: "stable",
  tags: ["video", "minimax", "hailuo", "h3"],
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE MiniMax \u5B98\u65B9 v2 \u63A5\u53E3\u5B9E\u6D4B\u901A\u8FC7\uFF1Atext \u573A\u666F\uFF08480P\u30014 \u79D2\u300116:9\uFF0C\u7EA6 124s \u5B8C\u6210\uFF0C\u76F4\u63A5\u8FD4\u56DE task.content.url \u4E0E usage.total_tokens=65100\uFF09\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u8BC1\u5B9E /v2/video_generation \u7684 duration \u8303\u56F4\uFF084\u201315s\uFF09\u3001resolution\uFF08480P/768P/2K\uFF09\u3001ratio\uFF08adaptive/16:9/4:3/1:1/3:4/9:16/21:9\uFF09\u4EE5\u53CA\u4E0D\u53EF\u8BBF\u95EE\u56FE\u7247 URL \u5F02\u6B65 failed\uFF08task.error.code=2013\uFF09\u3002\u672A\u5B9E\u6D4B\uFF1Afirst_frame / first_last_frame / reference \u4ED8\u8D39\u51FA\u7247\u3001768P/2K \u4E0E 15 \u79D2\u957F\u89C6\u9891\u3002",
    evidence: [
      "capabilities/video.minimax-h3/fixtures/poll-succeeded.json",
      "capabilities/video.minimax-h3/fixtures/poll-failed.json",
      TEST8
    ]
  },
  description: "MiniMax H3\uFF08\u6D77\u87BA 3\uFF0C\u5B98\u65B9 v2 \u63A5\u53E3\u76F4\u8FDE\uFF09\uFF1A\u65B0\u4E00\u4EE3\u5168\u6A21\u6001\u97F3\u89C6\u9891\u751F\u6210\uFF0C\u652F\u6301\u6587\u751F\u89C6\u9891\u3001\u9996\u5E27 / \u9996\u5C3E\u5E27\u4E0E\u591A\u6A21\u6001\u53C2\u8003\uFF08\u56FE\u7247 \u22649\u3001\u89C6\u9891 \u22643\u3001\u97F3\u9891 \u22643\uFF09\uFF0C\u8F93\u51FA 480P / 768P / 2K\u30014\u201315 \u79D2\u5E26\u539F\u751F\u7ACB\u4F53\u58F0\u89C6\u9891\u3002\u5F02\u6B65\u4EFB\u52A1\uFF0C\u67E5\u8BE2\u63A5\u53E3\u76F4\u63A5\u8FD4\u56DE MP4 \u4E0B\u8F7D\u94FE\u63A5\u4E0E\u7528\u91CF\u660E\u7EC6\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: MINIMAX_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "MiniMax API \u7684 base URL\uFF08\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF0C\u56FD\u9645\u7AD9\u9ED8\u8BA4 https://api.minimax.io\uFF0C\u56FD\u5185\u7AD9\u53EF\u8986\u76D6\u4E3A https://api.minimaxi.com\uFF09\u3002"
    }
  },
  secrets: {
    MINIMAX_API_KEY: { description: "MiniMax API Key\uFF08Bearer token\uFF09\u3002" }
  },
  input: {
    type: "object",
    properties: {
      resolution: {
        type: "string",
        enum: ["480P", "768P", "2K"],
        default: "768P",
        description: "\u8F93\u51FA\u5206\u8FA8\u7387\u6863\u4F4D\uFF1A480P / 768P / 2K\uFF0C\u7F3A\u7701 768P\u3002"
      },
      duration: {
        type: "integer",
        minimum: 4,
        maximum: 15,
        default: 5,
        description: "\u89C6\u9891\u65F6\u957F 4\u201315 \u79D2\uFF08\u6574\u6570\uFF09\uFF0C\u7F3A\u7701 5\u3002"
      },
      ratio: {
        type: "string",
        enum: RATIOS3,
        description: "\u753B\u5E45\u6BD4\u4F8B\uFF1A16:9 / 4:3 / 1:1 / 3:4 / 9:16 / 21:9 / adaptive\u3002"
      },
      callback_url: {
        type: "string",
        pattern: "^https?://",
        description: "\u53EF\u9009\u4EFB\u52A1\u72B6\u6001 Webhook \u56DE\u8C03\u5730\u5740\u3002"
      }
    }
  },
  scenarios: {
    text: {
      summary: "\u6587\u751F\u89C6\u9891\uFF1A\u4EC5\u7528\u6587\u672C\u63D0\u793A\u8BCD\uFF08\u9700\u6307\u5B9A\u5177\u4F53\u753B\u5E45\u6BD4\u4F8B\uFF0C\u4E0D\u80FD\u7528 adaptive\uFF09\u3002",
      when: "\u65E0\u53C2\u8003\u7D20\u6750\u3001\u7EAF\u6587\u5B57\u751F\u89C6\u9891\u65F6\u7528\u3002",
      input: {
        required: ["content", "ratio"],
        properties: {
          content: contentArr([textItem2], 1, 1, "\u6070\u597D 1 \u4E2A\u6587\u672C\u5143\u7D20\u3002"),
          ratio: {
            type: "string",
            enum: ["16:9", "4:3", "1:1", "3:4", "9:16", "21:9"],
            default: "16:9",
            description: "\u6587\u751F\u89C6\u9891\u5FC5\u987B\u6307\u5B9A\u5177\u4F53\u6BD4\u4F8B\uFF08\u4E0D\u652F\u6301 adaptive\uFF09\uFF0C\u7F3A\u7701 16:9\u3002"
          }
        }
      },
      example: {
        content: [{ type: "text", text: "Soft morning light over a calm ceramic teacup with gentle steam, static camera" }],
        resolution: "768P",
        duration: 5,
        ratio: "16:9"
      }
    },
    first_frame: {
      summary: "\u9996\u5E27\u751F\u89C6\u9891\uFF1A\u6307\u5B9A 1 \u5F20\u9996\u5E27\u56FE + \u6587\u672C\u63D0\u793A\u8BCD\uFF08\u753B\u5E45\u8DDF\u968F\u9996\u5E27\uFF0Cratio \u56FA\u5B9A adaptive\uFF09\u3002",
      when: "\u8981\u6C42\u89C6\u9891\u4ECE\u6307\u5B9A\u7B2C\u4E00\u5E27\u51FA\u53D1\u65F6\u7528\u3002",
      omit: ["ratio"],
      fixed: { ratio: "adaptive" },
      input: {
        required: ["content"],
        properties: {
          content: contentArr([textItem2, imageItem2(["first_frame"])], 2, 2, "1 \u4E2A\u6587\u672C\u63D0\u793A\u8BCD + 1 \u5F20 role=first_frame \u7684\u9996\u5E27\u56FE\u7247\u3002")
        }
      },
      checks: [count2({ type: "text" }, 1, 1, "text prompts"), count2({ role: "first_frame" }, 1, 1, "first-frame images")],
      example: {
        content: [
          { type: "text", text: "\u955C\u5934\u7F13\u7F13\u63A8\u8FDB\uFF0C\u5FAE\u98CE\u8F7B\u62C2\u6811\u53F6" },
          { type: "image_url", image_url: { url: "https://example.com/first.png" }, role: "first_frame" }
        ],
        resolution: "768P",
        duration: 5
      }
    },
    first_last_frame: {
      summary: "\u9996\u5C3E\u5E27\u751F\u89C6\u9891\uFF1A\u6307\u5B9A\u9996\u5E27\u56FE\u3001\u5C3E\u5E27\u56FE\u4E0E\u6587\u672C\u63D0\u793A\u8BCD\uFF08ratio \u56FA\u5B9A adaptive\uFF09\u3002",
      when: "\u9700\u8981\u4E25\u683C\u63A7\u5236\u5F00\u5934\u4E0E\u7ED3\u5C3E\u753B\u9762\u8FC7\u6E21\u65F6\u7528\u3002",
      omit: ["ratio"],
      fixed: { ratio: "adaptive" },
      input: {
        required: ["content"],
        properties: {
          content: contentArr([textItem2, imageItem2(["first_frame", "last_frame"])], 3, 3, "1 \u4E2A\u6587\u672C\u63D0\u793A\u8BCD + 1 \u5F20 first_frame + 1 \u5F20 last_frame \u56FE\u7247\u3002")
        }
      },
      checks: [
        count2({ type: "text" }, 1, 1, "text prompts"),
        count2({ role: "first_frame" }, 1, 1, "first-frame images"),
        count2({ role: "last_frame" }, 1, 1, "last-frame images")
      ],
      example: {
        content: [
          { type: "text", text: "\u82B1\u82DE\u7F13\u7F13\u7EFD\u653E\u6210\u76DB\u5F00\u7684\u82B1\u6735" },
          { type: "image_url", image_url: { url: "https://example.com/bud.png" }, role: "first_frame" },
          { type: "image_url", image_url: { url: "https://example.com/bloom.png" }, role: "last_frame" }
        ],
        resolution: "768P",
        duration: 5
      }
    },
    reference: {
      summary: "\u5168\u6A21\u6001\u53C2\u8003\u751F\u89C6\u9891\uFF1A\u7ED3\u5408\u53C2\u8003\u56FE\uFF08\u22649\uFF09\u3001\u53C2\u8003\u89C6\u9891\uFF08\u22643\uFF09\u3001\u53C2\u8003\u97F3\u9891\uFF08\u22643\uFF09\u4E0E\u63D0\u793A\u8BCD\u3002",
      when: "\u9700\u8981\u53C2\u8003\u4E3B\u4F53\u5F62\u8C61\u3001\u8FD0\u955C\u6216\u97F3\u8272\u751F\u6210\u89C6\u9891\u65F6\u7528\u3002",
      input: {
        required: ["content"],
        properties: {
          content: contentArr([textItem2, imageItem2(["reference_image"]), videoItem2, audioItem2], 2, 16, "1 \u4E2A\u6587\u672C\u63D0\u793A\u8BCD + \u81F3\u5C11 1 \u4E2A\u53C2\u8003\u7D20\u6750\uFF08\u56FE\u7247 \u22649\u3001\u89C6\u9891 \u22643\u3001\u97F3\u9891 \u22643\uFF09\u3002")
        }
      },
      checks: [
        count2({ type: "text" }, 1, 1, "text prompts"),
        count2({ type: ["image_url", "video_url", "audio_url"] }, 1, void 0, "reference media"),
        count2({ role: "reference_image" }, void 0, 9, "reference images"),
        count2({ role: "reference_video" }, void 0, 3, "reference videos"),
        count2({ role: "reference_audio" }, void 0, 3, "reference audios")
      ],
      example: {
        content: [
          { type: "text", text: "@Image1 \u4E2D\u7684\u5C0F\u72D7\u5728\u9633\u5149\u8349\u5730\u4E0A\u5954\u8DD1" },
          { type: "image_url", image_url: { url: "https://example.com/dog.png" }, role: "reference_image" }
        ],
        resolution: "768P",
        duration: 5,
        ratio: "16:9"
      }
    }
  },
  output: videoOutput,
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: "{{config.BASE_URL}}/v2/video_generation",
      headers: { Authorization: "Bearer {{secret.MINIMAX_API_KEY}}" },
      body: {
        model: MINIMAX_H3_MODEL,
        content: "{{input.content}}",
        resolution: "{{input.resolution?}}",
        duration: "{{input.duration?}}",
        ratio: "{{input.ratio?}}",
        callback_url: "{{input.callback_url?}}"
      }
    },
    poll: {
      method: "GET",
      url: "{{config.BASE_URL}}/v2/query/video_generation/{{remoteId}}",
      headers: { Authorization: "Bearer {{secret.MINIMAX_API_KEY}}" },
      intervalMs: 1e4,
      backoff: 1.5,
      maxIntervalMs: 6e4
    }
  },
  completion: {
    mode: "poll",
    remoteId: "$.task_id",
    status: {
      path: "$.task.status",
      map: {
        queued: "running",
        pending: "running",
        preparing: "running",
        running: "running",
        processing: "running",
        succeeded: "succeeded",
        failed: "failed",
        cancelled: "failed"
      }
    },
    result: {
      video_url: "$.task.content.url",
      model: "$.task.model",
      resolution: "$.task.resolution",
      duration: "$.task.duration",
      ratio: "$.task.ratio",
      usage: "$.task.usage"
    },
    error: "$.task.error.message"
  },
  policy: {
    idempotent: false,
    submitTimeoutMs: 6e4,
    pollTimeoutMs: 3e4,
    deadlineMs: 30 * 6e4
  },
  rules: [
    {
      text: "MiniMax-H3 \u5FC5\u987B\u4F7F\u7528 /v2/video_generation \u4E0E /v2/query/video_generation/{task_id} \u7AEF\u70B9\uFF1Bduration \u4E3A 4\u201315 \u79D2\uFF0Cresolution \u4E3A 480P / 768P / 2K\uFF0Cratio \u5141\u8BB8 16:9 / 4:3 / 1:1 / 3:4 / 9:16 / 21:9 / adaptive\uFF08\u5747\u7531 SDK \u9884\u68C0\u5E76\u901A\u8FC7\u4E0A\u6E38 400 \u63A2\u6D4B\u8BC1\u5B9E\uFF09\u3002",
      fields: ["duration", "resolution", "ratio"],
      enforcedBy: "sdk",
      verified: "2026-12-03",
      evidence: [DOC_URL2, TEST8]
    },
    {
      text: "\u4E0D\u53EF\u8BBF\u95EE\u7684\u53C2\u8003\u5A92\u4F53 URL \u5728\u63D0\u4EA4\u65F6\u4F1A\u88AB\u53D7\u7406\uFF0C\u968F\u540E\u5728\u5F02\u6B65\u6267\u884C\u9636\u6BB5\u5931\u8D25\uFF08task.status=failed\uFF0Cerror.code=2013\uFF09\u3002",
      fields: ["content"],
      enforcedBy: "upstream",
      verified: "2026-12-03",
      evidence: ["capabilities/video.minimax-h3/fixtures/poll-failed.json"]
    }
  ],
  errors: [
    { id: "invalid-media", match: { regex: "hostname resolution failed|download.*fail|invalid.*url" }, hint: "\u53C2\u8003\u56FE\u7247/\u89C6\u9891/\u97F3\u9891\u65E0\u6CD5\u8BBF\u95EE\uFF1A\u68C0\u67E5 URL \u662F\u5426\u516C\u7F51\u53EF\u8FBE\u3001\u672A\u8FC7\u671F\u3002", nextAction: "fix_input" },
    { id: "invalid-params", match: { contains: "2013" }, hint: "MiniMax v2 \u53C2\u6570\u975E\u6CD5\uFF082013\uFF09\uFF1A\u68C0\u67E5 content \u5143\u7D20\u3001duration\uFF084\u201315\uFF09\u3001resolution\uFF08480P/768P/2K\uFF09\u6216 ratio\u3002", nextAction: "fix_input" },
    { id: "content-safety", match: { regex: "1026|1027|sensitive|risk" }, hint: "\u63D0\u793A\u8BCD\u6216\u53C2\u8003\u7D20\u6750\u672A\u901A\u8FC7\u5185\u5BB9\u5B89\u5168\u5BA1\u6838\uFF0C\u8BF7\u8C03\u6574\u540E\u91CD\u8BD5\u3002", nextAction: "fix_input" },
    { id: "insufficient-balance", match: { regex: "1008|insufficient balance" }, hint: "MiniMax \u8D26\u6237\u4F59\u989D\u4E0D\u8DB3\uFF0C\u8BF7\u5148\u5145\u503C\u3002", nextAction: "ask_user", retryable: false },
    { id: "rate-limited", match: { status: 429 }, hint: "\u89E6\u53D1 MiniMax \u9650\u6D41\u6216\u5E76\u53D1\u4E0A\u9650\u3002SDK \u5DF2\u9000\u907F\u91CD\u8BD5\uFF0C\u4ECD\u5931\u8D25\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", nextAction: "wait" },
    { id: "auth", match: { status: [401, 403] }, hint: "MINIMAX_API_KEY \u65E0\u6548\u6216\u4E0E\u7AD9\u70B9\uFF08api.minimax.io / api.minimaxi.com\uFF09\u4E0D\u5339\u914D\u3002", nextAction: "ask_user" },
    { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u4EFB\u52A1\u53EF\u80FD\u5DF2\u53D7\u7406\u5E76\u8BA1\u8D39\uFF0C\u8BF7\u5230 MiniMax \u63A7\u5236\u53F0\u6838\u5BF9\u540E\u518D\u7528 resolve() \u7ED3\u5355\u3002" }
  ],
  "x-billing": {
    paid: true,
    unit: "token",
    notes: ["\u6309\u5206\u8FA8\u7387\u3001\u65F6\u957F\u4E0E\u8F93\u5165\u8F93\u51FA token \u8BA1\u8D39\uFF0C\u8BE6\u89C1 usage.total_tokens / total_seconds"]
  },
  "x-model": MINIMAX_H3_MODEL
});

// node_modules/@miragari/aigc-capabilities/dist/capabilities/audio.elevenlabs-v4/capability.js
var ELEVENLABS_BASE_URL = "https://api.elevenlabs.io";
var ELEVENLABS_V4_MODEL = "eleven_v4";
var DOC_URL3 = "https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps";
var TEST9 = "test/elevenlabs.test.ts";
var OUTPUT_FORMATS = [
  "mp3_22050_32",
  "mp3_44100_32",
  "mp3_44100_64",
  "mp3_44100_96",
  "mp3_44100_128",
  "mp3_44100_192",
  "pcm_16000",
  "pcm_22050",
  "pcm_24000",
  "pcm_44100",
  "ulaw_8000"
];
var elevenlabsV4 = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: "audio.elevenlabs-v4",
  version: "2",
  status: "stable",
  tags: ["audio", "tts", "elevenlabs"],
  verified: {
    date: "2026-12-03",
    notes: '\u76F4\u8FDE ElevenLabs \u5B98\u65B9\u63A5\u53E3\u5B9E\u6D4B\u901A\u8FC7\uFF1Aeleven_v4\uFF08voice_id=CwhRBWXzGAHq8TQ4Fs17\uFF0C\u77ED\u6587\u672C "Hello."\uFF0C\u7EA6 1.16s\uFF09\uFF0C\u786E\u8BA4\u54CD\u5E94\u5B57\u6BB5\u4E3A audio_base64\u3001alignment\u3001normalized_alignment \u53CA quality_check\uFF08\u53EF\u4E3A null\uFF09\uFF1B\u514D\u8D39\u67E5\u8BE2 /v1/models \u786E\u8BA4 eleven_v4 \u5DF2\u4E0A\u7EBF\u3002\u672A\u5B9E\u6D4B\uFF1Avoice_settings\u3001language_code\u3001output_format \u975E\u9ED8\u8BA4\u503C\u3001\u957F\u6587\u672C\u4E0E\u4E0A\u4E0B\u6587\u62FC\u63A5\uFF08previous_text/next_text\uFF09\u3002',
    evidence: [
      "capabilities/audio.elevenlabs-v4/fixtures/tts.json",
      TEST9
    ]
  },
  description: "ElevenLabs V4 \u8BED\u97F3\u5408\u6210\uFF08\u5B98\u65B9\u76F4\u8FDE\uFF0C\u652F\u6301 90+ \u8BED\u8A00\uFF09\uFF1A\u901A\u8FC7 /v1/text-to-speech/{voice_id}/with-timestamps \u540C\u6B65\u8FD4\u56DE Base64 \u97F3\u9891\uFF08audio_base64\uFF09\u53CA\u9010\u5B57\u7B26\u8D77\u6B62\u65F6\u95F4\u6233\uFF0C\u9002\u5408\u914D\u97F3\u3001\u53E3\u64AD\u4E0E\u5B57\u5E55/\u53E3\u578B\u5BF9\u9F50\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: ELEVENLABS_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "ElevenLabs API \u7684 base URL\uFF08\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF0C\u9ED8\u8BA4 https://api.elevenlabs.io\uFF09\u3002"
    }
  },
  secrets: {
    ELEVENLABS_API_KEY: { description: "ElevenLabs API Key\uFF08\u901A\u8FC7\u8BF7\u6C42\u5934 xi-api-key \u4F20\u9012\uFF09\u3002" }
  },
  input: {
    type: "object",
    required: ["voice_id", "text"],
    properties: {
      voice_id: {
        type: "string",
        minLength: 1,
        pattern: "^[A-Za-z0-9_-]+$",
        description: "\u76EE\u6807\u97F3\u8272 ID\uFF08\u5FC5\u586B\uFF0C\u53EF\u7531 GET /v1/voices \u83B7\u53D6\uFF0C\u5982 CwhRBWXzGAHq8TQ4Fs17\uFF09\u3002"
      },
      text: {
        type: "string",
        minLength: 1,
        description: "\u8981\u5408\u6210\u4E3A\u8BED\u97F3\u7684\u6587\u672C\u5185\u5BB9\uFF08\u5FC5\u586B\uFF09\u3002"
      },
      output_format: {
        type: "string",
        enum: OUTPUT_FORMATS,
        description: "\u97F3\u9891\u7F16\u7801\u683C\u5F0F\uFF08query \u53C2\u6570\uFF0C\u5B98\u65B9\u7F3A\u7701 mp3_44100_128\uFF1B\u9AD8\u7801\u7387 mp3_44100_192 / pcm_44100 \u9700\u5BF9\u5E94\u8BA2\u9605\u6863\u4F4D\uFF09\u3002"
      },
      language_code: {
        type: "string",
        pattern: "^[a-z]{2}$",
        description: "\u53EF\u9009 ISO 639-1 \u4E24\u4F4D\u8BED\u8A00\u7801\uFF08\u5982 zh\u3001en\u3001ja\uFF09\u3002"
      },
      voice_settings: {
        type: "object",
        additionalProperties: false,
        description: "\u53EF\u9009\u97F3\u8272\u8C03\u8282\u53C2\u6570\u3002",
        properties: {
          stability: { type: "number", minimum: 0, maximum: 1, description: "\u7A33\u5B9A\u6027 0\u20131\u3002" },
          similarity_boost: { type: "number", minimum: 0, maximum: 1, description: "\u97F3\u8272\u76F8\u4F3C\u5EA6 0\u20131\u3002" },
          style: { type: "number", minimum: 0, maximum: 1, description: "\u98CE\u683C\u5938\u5F20\u5EA6 0\u20131\uFF08eleven_v4 \u53EF\u80FD\u4E0D\u652F\u6301\uFF0C\u89C6\u6A21\u578B\u80FD\u529B\uFF09\u3002" },
          use_speaker_boost: { type: "boolean", description: "\u662F\u5426\u5F00\u542F\u4EBA\u58F0\u589E\u5F3A\u3002" },
          speed: { type: "number", minimum: 0.7, maximum: 1.2, description: "\u8BED\u901F\u500D\u7387 0.7\u20131.2\uFF0C\u7F3A\u7701 1.0\u3002" }
        }
      },
      seed: {
        type: "integer",
        minimum: 0,
        maximum: 4294967295,
        description: "\u53EF\u9009\u968F\u673A\u79CD\u5B50\uFF080\u20134294967295\uFF09\uFF0C\u7528\u4E8E\u63D0\u5347\u786E\u5B9A\u6027\u3002"
      },
      previous_text: { type: "string", description: "\u524D\u6587\u4E0A\u4E0B\u6587\uFF08\u4E0D\u53D1\u97F3\uFF0C\u4EC5\u7528\u4E8E\u8854\u63A5\u97F5\u5F8B\uFF09\u3002" },
      next_text: { type: "string", description: "\u540E\u6587\u4E0A\u4E0B\u6587\uFF08\u4E0D\u53D1\u97F3\uFF0C\u4EC5\u7528\u4E8E\u8854\u63A5\u97F5\u5F8B\uFF09\u3002" }
    }
  },
  output: speechOutput,
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: "{{config.BASE_URL}}/v1/text-to-speech/{{input.voice_id}}/with-timestamps",
      query: {
        output_format: "{{input.output_format?}}"
      },
      headers: { "xi-api-key": "{{secret.ELEVENLABS_API_KEY}}" },
      body: {
        text: "{{input.text}}",
        model_id: ELEVENLABS_V4_MODEL,
        language_code: "{{input.language_code?}}",
        voice_settings: "{{input.voice_settings?}}",
        seed: "{{input.seed?}}",
        previous_text: "{{input.previous_text?}}",
        next_text: "{{input.next_text?}}"
      }
    }
  },
  completion: { mode: "sync" },
  policy: {
    idempotent: false,
    submitTimeoutMs: 12e4,
    deadlineMs: 14e4,
    maxSubmitAttempts: 3
  },
  rules: [
    {
      text: "\u4F7F\u7528 /with-timestamps JSON \u7AEF\u70B9\u8FD4\u56DE audio_base64 \u4E0E\u5B57\u7EA7\u65F6\u95F4\u6233\uFF1Bvoice_id \u4F1A\u62FC\u5165 URL \u8DEF\u5F84\uFF0C\u4EC5\u5141\u8BB8\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u4E0B\u5212\u7EBF\u548C\u8FDE\u5B57\u7B26\uFF08SDK \u9884\u68C0\u9632\u6B62\u8DEF\u5F84\u6CE8\u5165\uFF09\u3002",
      fields: ["voice_id"],
      enforcedBy: "sdk",
      verified: "2026-12-03",
      evidence: [DOC_URL3, "capabilities/audio.elevenlabs-v4/fixtures/tts.json", TEST9]
    },
    {
      text: "\u6839\u636E /v1/models \u5143\u6570\u636E\uFF0Celeven_v4 \u4E0D\u652F\u6301 style \u4E0E speaker_boost \u8C03\u8282\uFF1B\u82E5\u4F20\u5165\u53EF\u80FD\u88AB\u4E0A\u6E38\u5FFD\u7565\u6216\u62A5\u9519\u3002",
      fields: ["voice_settings"],
      enforcedBy: "upstream",
      verified: "2026-12-03",
      evidence: [DOC_URL3]
    }
  ],
  errors: [
    { id: "voice-not-found", match: { regex: "voice_not_found|404" }, hint: "\u6307\u5B9A\u7684 voice_id \u4E0D\u5B58\u5728\u6216\u5F53\u524D\u8D26\u53F7\u65E0\u6743\u4F7F\u7528\uFF1A\u8BF7\u901A\u8FC7 GET /v1/voices \u786E\u8BA4\u53EF\u7528\u97F3\u8272 ID\u3002", nextAction: "fix_input" },
    { id: "quota-exceeded", match: { contains: "quota_exceeded" }, hint: "ElevenLabs \u5B57\u7B26\u914D\u989D\u5DF2\u7528\u5C3D\uFF0C\u8BF7\u5347\u7EA7\u5957\u9910\u6216\u5145\u503C\u3002", nextAction: "ask_user", retryable: false },
    { id: "validation-error", match: { status: 422 }, hint: "\u8BF7\u6C42\u53C2\u6570\u6821\u9A8C\u5931\u8D25\uFF08HTTP 422\uFF09\uFF1A\u68C0\u67E5 text\u3001language_code \u6216 voice_settings \u53D6\u503C\u8303\u56F4\u3002", nextAction: "fix_input" },
    { id: "rate-limited", match: { status: 429 }, hint: "\u89E6\u53D1 ElevenLabs \u5E76\u53D1\u6216\u901F\u7387\u9650\u5236\u3002SDK \u5DF2\u9000\u907F\u91CD\u8BD5\uFF0C\u4ECD\u5931\u8D25\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", nextAction: "wait" },
    { id: "auth", match: { status: [401, 403] }, hint: "ELEVENLABS_API_KEY \u65E0\u6548\u3001\u7F3A\u5C11 TTS \u6743\u9650\u6216\u8D26\u53F7\u53D7\u9650\u3002", nextAction: "ask_user" },
    { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u53EF\u80FD\u5DF2\u6263\u51CF\u5B57\u7B26\u914D\u989D\uFF0C\u8BF7\u6838\u5BF9\u540E\u518D\u7528 resolve() \u7ED3\u5355\u3002" }
  ],
  "x-billing": {
    paid: true,
    unit: "character",
    notes: ["\u6309\u8F93\u5165\u6587\u672C\u5B57\u7B26\u6570\u6263\u51CF ElevenLabs \u5B57\u7B26\u989D\u5EA6"]
  },
  "x-model": ELEVENLABS_V4_MODEL
});

// node_modules/@miragari/aigc-capabilities/dist/capabilities/model3d.tripo-v3-5/capability.js
var TRIPO_BASE_URL = "https://openapi.tripo3d.com/v3";
var TRIPO_V3_5_MODEL = "v3.5-20261108";
var DOC_URL4 = "https://developers.tripo3d.com";
var TEST10 = "test/tripo.test.ts";
var tripoV35 = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: "model3d.tripo-v3-5",
  version: "2",
  status: "stable",
  tags: ["model3d", "3d", "tripo3d"],
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE Tripo OpenAPI v3\uFF08openapi.tripo3d.com/v3\uFF09\u5B9E\u6D4B\u901A\u8FC7\uFF1Atext \u573A\u666F\uFF08v3.5-20261108\u3001texture=true\u3001pbr=true\u3001texture_quality=fast\uFF0C\u7EA6 183s \u5B8C\u6210\uFF0Ccredits_consumed=20\uFF09\uFF0C\u8F6E\u8BE2\u8FD4\u56DE progress 0\u2013100 \u53CA output.model_url / rendered_image_url / generated_image_url\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4 texture_quality \u5141\u8BB8 fast/standard/detailed/extreme\u3001image \u573A\u666F\u4E0D\u53EF\u8BBF\u95EE URL \u8FD4\u56DE HTTP 400 code=1004\u3002\u672A\u5B9E\u6D4B\uFF1Aimage \u573A\u666F\u4ED8\u8D39\u751F\u6210\u3001face_limit\u3001geometry_quality\u3001standard/detailed/extreme \u8D34\u56FE\u6863\u4F4D\u3002",
    evidence: [
      "capabilities/model3d.tripo-v3-5/fixtures/poll-succeeded.json",
      TEST10
    ]
  },
  description: "Tripo3D v3.5\uFF08OpenAPI v3 \u5B98\u65B9\u76F4\u8FDE\uFF09\uFF1A\u652F\u6301\u6587\u751F 3D\uFF08text\uFF09\u4E0E\u56FE\u751F 3D\uFF08image\uFF09\uFF0C\u751F\u6210\u5E26 PBR \u6750\u8D28\u7684 GLB \u6A21\u578B\u53CA\u6E32\u67D3\u9884\u89C8\u56FE\u3002\u5F02\u6B65\u4EFB\u52A1\uFF08\u5E26 0\u2013100 \u8FDB\u5EA6\uFF09\uFF1B\u6A21\u578B\u4E0B\u8F7D\u94FE\u63A5\u901A\u5E38 5 \u5206\u949F\u5185\u6709\u6548\uFF08\u670D\u52A1\u7AEF\u4FDD\u7559 7 \u5929\uFF09\uFF0C\u8BF7\u53CA\u65F6\u8F6C\u5B58\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: TRIPO_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "Tripo OpenAPI v3 \u7684 base URL\uFF08\u542B /v3\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF1B\u4E2D\u56FD\u7AD9\u9ED8\u8BA4 https://openapi.tripo3d.com/v3\uFF0C\u56FD\u9645\u7AD9\u53EF\u8986\u76D6\u4E3A https://openapi.tripo3d.ai/v3\uFF09\u3002"
    }
  },
  secrets: {
    TRIPO_API_KEY: { description: "Tripo3D API Key\uFF08Bearer token\uFF0Ctsk_ \u5F00\u5934\uFF09\u3002" }
  },
  input: {
    type: "object",
    properties: {
      texture: { type: "boolean", default: true, description: "\u662F\u5426\u751F\u6210\u8D34\u56FE\uFF0C\u7F3A\u7701 true\u3002" },
      pbr: { type: "boolean", default: true, description: "\u662F\u5426\u751F\u6210 PBR \u6750\u8D28\uFF08\u91D1\u5C5E\u5EA6/\u7C97\u7CD9\u5EA6/\u6CD5\u7EBF\uFF09\uFF0C\u7F3A\u7701 true\u3002" },
      texture_quality: {
        type: "string",
        enum: ["fast", "standard", "detailed", "extreme"],
        description: "\u8D34\u56FE\u8D28\u91CF\u6863\u4F4D\uFF1Afast / standard / detailed / extreme\u3002"
      },
      geometry_quality: {
        type: "string",
        enum: ["standard", "detailed"],
        description: "\u51E0\u4F55\u7F51\u683C\u7CBE\u7EC6\u5EA6\uFF1Astandard \u6216 detailed\u3002"
      },
      face_limit: {
        type: "integer",
        minimum: 1e3,
        maximum: 1e6,
        description: "\u53EF\u9009\u6700\u5927\u4E09\u89D2\u9762\u6570\u9650\u5236\u3002"
      },
      texture_alignment: {
        type: "string",
        enum: ["original_image", "geometry"],
        description: "\u8D34\u56FE\u5BF9\u9F50\u65B9\u5F0F\uFF1Aoriginal_image\uFF08\u4F18\u5148\u8D34\u5408\u539F\u56FE\uFF09\u6216 geometry\uFF08\u4F18\u5148\u8D34\u5408\u51E0\u4F55\u7ED3\u6784\uFF09\u3002"
      },
      negative_prompt: { type: "string", maxLength: 1024, description: "\u8D1F\u5411\u63D0\u793A\u8BCD\uFF08\u53EF\u9009\uFF09\u3002" },
      model_seed: { type: "integer", description: "\u51E0\u4F55\u751F\u6210\u968F\u673A\u79CD\u5B50\uFF08\u53EF\u9009\uFF09\u3002" },
      texture_seed: { type: "integer", description: "\u8D34\u56FE\u751F\u6210\u968F\u673A\u79CD\u5B50\uFF08\u53EF\u9009\uFF09\u3002" }
    }
  },
  scenarios: {
    text: {
      summary: "\u6587\u751F 3D\uFF08POST /generation/text-to-model\uFF09\u3002",
      when: "\u6CA1\u6709\u53C2\u8003\u56FE\u3001\u51ED\u6587\u5B57\u63CF\u8FF0\u751F\u6210 3D \u6A21\u578B\u65F6\u7528\uFF1B\u6709\u53C2\u8003\u56FE\u65F6\u7528 image \u573A\u666F\u3002",
      fixed: { _endpoint: "text-to-model" },
      input: {
        required: ["prompt"],
        properties: {
          prompt: { type: "string", minLength: 1, maxLength: 1024, description: "3D \u6A21\u578B\u6587\u5B57\u63CF\u8FF0\uFF08\u5FC5\u586B\uFF0C\u22641024 \u5B57\u7B26\uFF09\u3002" }
        }
      },
      example: {
        prompt: "A minimalist wooden cube stool",
        texture: true,
        pbr: true,
        texture_quality: "standard"
      }
    },
    image: {
      summary: "\u56FE\u751F 3D\uFF08POST /generation/image-to-model\uFF09\u3002",
      when: "\u57FA\u4E8E\u5355\u5F20\u53C2\u8003\u56FE\u7247\uFF08PNG/JPG/WebP\uFF09\u91CD\u5EFA 3D \u6A21\u578B\u65F6\u7528\u3002",
      fixed: { _endpoint: "image-to-model" },
      input: {
        required: ["file"],
        properties: {
          file: {
            type: "object",
            additionalProperties: false,
            description: "\u53C2\u8003\u56FE\u7247\u5BF9\u8C61\uFF1A\u4F20\u516C\u7F51 URL\uFF08{ url }\uFF09\u6216\u5148\u4E0A\u4F20\u53D6\u5F97\u7684 file_token\uFF08{ file_token, type }\uFF09\u3002",
            properties: {
              url: { type: "string", minLength: 1, description: "\u516C\u7F51\u53EF\u8BBF\u95EE\u7684\u56FE\u7247 URL\u3002" },
              file_token: { type: "string", minLength: 1, description: "\u901A\u8FC7 Tripo \u4E0A\u4F20\u63A5\u53E3\u83B7\u53D6\u7684 file_token\u3002" },
              type: { type: "string", enum: ["png", "jpg", "jpeg", "webp"], description: "\u56FE\u7247\u683C\u5F0F\u540E\u7F00\uFF08\u4F20 file_token \u65F6\u5EFA\u8BAE\u6307\u5B9A\uFF09\u3002" }
            }
          }
        }
      },
      example: {
        file: { url: "https://example.com/chair.png" },
        texture: true,
        pbr: true,
        texture_quality: "standard"
      }
    }
  },
  output: modelOutput,
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: "{{config.BASE_URL}}/generation/{{input._endpoint}}",
      headers: { Authorization: "Bearer {{secret.TRIPO_API_KEY}}" },
      body: {
        model: TRIPO_V3_5_MODEL,
        prompt: "{{input.prompt?}}",
        negative_prompt: "{{input.negative_prompt?}}",
        file: "{{input.file?}}",
        texture: "{{input.texture?}}",
        pbr: "{{input.pbr?}}",
        texture_quality: "{{input.texture_quality?}}",
        geometry_quality: "{{input.geometry_quality?}}",
        face_limit: "{{input.face_limit?}}",
        texture_alignment: "{{input.texture_alignment?}}",
        model_seed: "{{input.model_seed?}}",
        texture_seed: "{{input.texture_seed?}}"
      }
    },
    poll: {
      method: "GET",
      url: "{{config.BASE_URL}}/tasks/{{remoteId}}",
      headers: { Authorization: "Bearer {{secret.TRIPO_API_KEY}}" },
      intervalMs: 5e3,
      backoff: 1.5,
      maxIntervalMs: 2e4
    }
  },
  completion: {
    mode: "poll",
    remoteId: "$.data.task_id",
    status: {
      path: "$.data.status",
      map: {
        queued: "running",
        running: "running",
        success: "succeeded",
        failed: "failed",
        cancelled: "failed",
        banned: "failed",
        expired: "failed"
      }
    },
    progress: "$.data.progress",
    result: {
      model_url: "$.data.output.model_url",
      rendered_image_url: "$.data.output.rendered_image_url",
      generated_image_url: "$.data.output.generated_image_url",
      credits_consumed: "$.data.credits_consumed",
      cost_amount: "$.data.cost_amount",
      currency: "$.data.currency"
    },
    error: "$.message"
  },
  policy: {
    idempotent: false,
    submitTimeoutMs: 6e4,
    pollTimeoutMs: 3e4,
    deadlineMs: 20 * 6e4
  },
  rules: [
    {
      text: "Tripo OpenAPI v2 \u5DF2\u9000\u5F79\uFF0C\u672C\u5B9A\u4E49\u76F4\u8FDE v3 \u63A5\u53E3\uFF08/v3/generation/text-to-model\u3001/v3/generation/image-to-model \u4E0E /v3/tasks/{id}\uFF09\uFF1Btexture_quality \u4EC5\u5141\u8BB8 fast / standard / detailed / extreme\uFF08\u5DF2\u7531 SDK \u6821\u9A8C\u5E76\u901A\u8FC7\u4E0A\u6E38\u63A2\u6D4B\u8BC1\u5B9E\uFF09\u3002",
      fields: ["texture_quality"],
      enforcedBy: "sdk",
      verified: "2026-12-03",
      evidence: [DOC_URL4, TEST10]
    },
    {
      text: "\u751F\u6210\u7684 model_url \u7B7E\u540D\u94FE\u63A5\u901A\u5E38\u4EC5 5 \u5206\u949F\u6709\u6548\uFF0C\u62FF\u5230\u7ED3\u679C\u540E\u9700\u7ACB\u5373\u4E0B\u8F7D\u6216\u8F6C\u5B58\u5230\u81EA\u6709\u5BF9\u8C61\u5B58\u50A8\u3002",
      enforcedBy: "upstream",
      evidence: [DOC_URL4]
    }
  ],
  errors: [
    { id: "invalid-image", match: { contains: "input image URL is not accessible" }, hint: "\u53C2\u8003\u56FE\u7247\u65E0\u6CD5\u8BBF\u95EE\uFF1A\u786E\u8BA4 file.url \u516C\u7F51\u53EF\u8FBE\uFF0C\u6216\u6539\u7528 Tripo \u4E0A\u4F20\u63A5\u53E3\u53D6\u5F97 file_token\u3002", nextAction: "fix_input" },
    { id: "invalid-parameter", match: { status: 400, contains: "1004" }, hint: "\u8BF7\u6C42\u53C2\u6570\u4E0D\u5408\u6CD5\uFF08code 1004\uFF09\uFF1A\u68C0\u67E5 prompt\u3001file\u3001texture_quality \u6216 face_limit\u3002", nextAction: "fix_input" },
    { id: "insufficient-credits", match: { regex: "2010|insufficient.*credit|balance" }, hint: "Tripo3D \u8D26\u6237\u79EF\u5206\u4E0D\u8DB3\uFF0C\u8BF7\u5148\u5145\u503C\u3002", nextAction: "ask_user", retryable: false },
    { id: "content-policy", match: { regex: "banned|moderation|content.*policy" }, hint: "\u8F93\u5165\u5185\u5BB9\u672A\u901A\u8FC7\u5B89\u5168\u5BA1\u6838\uFF0C\u8BF7\u4FEE\u6539\u63D0\u793A\u8BCD\u6216\u53C2\u8003\u56FE\u3002", nextAction: "fix_input" },
    { id: "rate-limited", match: { status: 429 }, hint: "\u89E6\u53D1 Tripo3D \u9650\u6D41\u6216\u5E76\u53D1\u4E0A\u9650\u3002SDK \u5DF2\u9000\u907F\u91CD\u8BD5\uFF0C\u4ECD\u5931\u8D25\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", nextAction: "wait" },
    { id: "auth", match: { status: [401, 403] }, hint: "TRIPO_API_KEY \u65E0\u6548\u6216\u4E0E\u7AD9\u70B9\uFF08.com / .ai\uFF09\u4E0D\u5339\u914D\u3002", nextAction: "ask_user" },
    { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u4EFB\u52A1\u53EF\u80FD\u5DF2\u51BB\u7ED3\u79EF\u5206\u5E76\u6392\u961F\u6267\u884C\uFF0C\u8BF7\u6838\u5BF9\u540E\u518D\u7528 resolve() \u7ED3\u5355\u3002" }
  ],
  "x-billing": {
    paid: true,
    unit: "credit",
    notes: ["\u6309\u6A21\u578B\u7248\u672C\u4E0E\u8D34\u56FE\u6863\u4F4D\u6D88\u8017\u79EF\u5206\uFF0C\u5931\u8D25\u4EFB\u52A1\u51BB\u7ED3\u79EF\u5206\u81EA\u52A8\u9000\u56DE"]
  },
  "x-model": TRIPO_V3_5_MODEL
});

// node_modules/@miragari/aigc-capabilities/dist/capabilities/audio.suno-v6/capability.js
var SUNO_BASE_URL = "https://api.sunoapi.org/api/v1";
var SUNO_V6_MODEL = "V6";
var DOC_URL5 = "https://docs.sunoapi.org/suno-api/generate-music";
var TEST11 = "test/suno.test.ts";
var sunoV6 = defineCapability({
  $schema: CAPABILITY_SCHEMA_URL,
  schemaVersion: 1,
  id: "audio.suno-v6",
  version: "2",
  status: "stable",
  tags: ["audio", "music", "suno"],
  verified: {
    date: "2026-12-03",
    notes: "\u76F4\u8FDE SunoAPI.org \u5B9E\u6D4B\u901A\u8FC7\uFF1Asimple \u573A\u666F\uFF08instrumental=true\u3001model=V6\uFF0C\u7EA6 30s \u5185\u5B8C\u6210\uFF09\uFF0C\u5B9E\u6D4B\u786E\u8BA4\u7ED3\u679C\u66F2\u76EE\u6570\u7EC4\u4F4D\u4E8E data.response.sunoData[]\uFF08\u6BCF\u6761\u542B audio_url\u3001stream_audio_url\u3001image_url\u3001title\u3001tags\u3001duration\uFF09\uFF1B\u96F6\u8D39\u7528\u63A2\u6D4B\u786E\u8BA4 callBackUrl \u5FC5\u586B\u4E14\u4E1A\u52A1\u62A5\u9519\u8FD4\u56DE HTTP 200 + code=400 + data=null\u3002\u672A\u5B9E\u6D4B\uFF1Acustom \u573A\u666F\u3001\u5E26\u4EBA\u58F0\uFF08instrumental=false\uFF09\u3001vocalGender\u3001negativeTags\u3001\u6743\u91CD\u8C03\u8282\u3002",
    evidence: [
      "capabilities/audio.suno-v6/fixtures/poll-succeeded.json",
      TEST11
    ]
  },
  description: "Suno V6 \u97F3\u4E50\u751F\u6210\uFF08SunoAPI.org \u6700\u65B0\u65D7\u8230\u6A21\u578B\uFF09\uFF1A\u652F\u6301\u7075\u611F\u6A21\u5F0F\uFF08simple\uFF09\u4E0E\u81EA\u5B9A\u4E49\u8BCD\u66F2\u6A21\u5F0F\uFF08custom\uFF09\uFF0C\u6BCF\u6B21\u751F\u6210\u901A\u5E38\u8FD4\u56DE 2 \u9996\u5B8C\u6574\u6B4C\u66F2\uFF08\u542B MP3 \u94FE\u63A5\u3001\u5C01\u9762\u56FE\u4E0E\u65F6\u957F\uFF09\u3002\u5F02\u6B65\u4EFB\u52A1\uFF1A\u63D0\u4EA4\u540E\u8F6E\u8BE2 GET /generate/record-info?taskId={id}\uFF1B\u97F3\u9891\u94FE\u63A5\u6709\u65F6\u6548\uFF0C\u8BF7\u53CA\u65F6\u8F6C\u5B58\u3002",
  config: {
    BASE_URL: {
      type: "string",
      default: SUNO_BASE_URL,
      pattern: BASE_URL_PATTERN,
      description: "SunoAPI.org \u7684 base URL\uFF08\u542B /api/v1\uFF0C\u4E0D\u5E26\u7ED3\u5C3E\u659C\u6760\uFF09\u3002"
    }
  },
  secrets: {
    SUNO_API_KEY: { description: "SunoAPI.org API Key\uFF08Bearer token\uFF09\u3002" }
  },
  input: {
    type: "object",
    properties: {
      instrumental: {
        type: "boolean",
        default: false,
        description: "\u662F\u5426\u7EAF\u97F3\u4E50\uFF08\u65E0\u4EBA\u58F0\uFF09\uFF0C\u7F3A\u7701 false\u3002"
      },
      callBackUrl: {
        type: "string",
        pattern: "^https?://",
        description: "Webhook \u56DE\u8C03\u5730\u5740\uFF08\u4E0A\u6E38\u5F3A\u5236\u5FC5\u586B\uFF1B\u4EC5\u4F7F\u7528\u8F6E\u8BE2\u65F6\u53EF\u586B\u4E00\u4E2A\u5408\u6CD5\u7684 https:// \u5360\u4F4D URL\uFF09\u3002"
      },
      negativeTags: { type: "string", description: "\u8981\u89C4\u907F\u7684\u97F3\u4E50\u98CE\u683C\u6807\u7B7E\uFF08\u53EF\u9009\uFF09\u3002" },
      vocalGender: {
        type: "string",
        enum: ["m", "f"],
        description: "\u4EBA\u58F0\u6027\u522B\u504F\u597D\uFF1Am\uFF08\u7537\u58F0\uFF09\u6216 f\uFF08\u5973\u58F0\uFF09\uFF0C\u4EC5\u975E\u7EAF\u97F3\u4E50\u65F6\u751F\u6548\u3002"
      },
      styleWeight: { type: "number", minimum: 0, maximum: 1, description: "\u98CE\u683C\u6743\u91CD 0\u20131\u3002" },
      weirdnessConstraint: { type: "number", minimum: 0, maximum: 1, description: "\u521B\u610F/\u5B9E\u9A8C\u6027\u7EA6\u675F 0\u20131\u3002" },
      audioWeight: { type: "number", minimum: 0, maximum: 1, description: "\u97F3\u9891\u7279\u5F81\u6743\u91CD 0\u20131\u3002" }
    }
  },
  scenarios: {
    simple: {
      summary: "\u7075\u611F\u6A21\u5F0F\uFF08customMode=false\uFF09\uFF1A\u53EA\u9700\u4E00\u53E5\u8BDD\u63CF\u8FF0\u4E3B\u9898\u4E0E\u6C1B\u56F4\uFF0C\u81EA\u52A8\u5199\u8BCD\u8C31\u66F2\u3002",
      when: "\u5FEB\u901F\u751F\u6210\u97F3\u4E50\u3001\u4E0D\u9700\u8981\u81EA\u5DF1\u5199\u6B4C\u8BCD\u6216\u7CBE\u786E\u6307\u5B9A\u66F2\u540D\u4E0E\u98CE\u683C\u65F6\u7528\uFF1B\u8981\u81EA\u5DF1\u63D0\u4F9B\u6B4C\u8BCD/\u6807\u9898/\u98CE\u683C\u7528 custom\u3002",
      fixed: { customMode: false },
      input: {
        required: ["prompt", "callBackUrl"],
        properties: {
          prompt: { type: "string", minLength: 1, maxLength: 500, description: "\u97F3\u4E50\u4E3B\u9898\u3001\u6C1B\u56F4\u4E0E\u4E50\u5668\u63CF\u8FF0\uFF08\u5FC5\u586B\uFF0C\u2264500 \u5B57\u7B26\uFF09\u3002" }
        }
      },
      example: {
        prompt: "A short calm acoustic piano piece for a rainy morning",
        instrumental: true,
        callBackUrl: "https://example.com/suno-callback"
      }
    },
    custom: {
      summary: "\u81EA\u5B9A\u4E49\u6A21\u5F0F\uFF08customMode=true\uFF09\uFF1A\u663E\u5F0F\u6307\u5B9A\u98CE\u683C\uFF08style\uFF09\u3001\u6807\u9898\uFF08title\uFF09\u4E0E\u53EF\u9009\u6B4C\u8BCD\uFF08prompt\uFF09\u3002",
      when: "\u9700\u8981\u63D0\u4F9B\u5B8C\u6574\u6B4C\u8BCD\u3001\u6307\u5B9A\u66F2\u540D\u4E0E\u7CBE\u786E\u66F2\u98CE\u6807\u7B7E\u65F6\u7528\u3002",
      fixed: { customMode: true },
      input: {
        required: ["style", "title", "callBackUrl"],
        properties: {
          style: { type: "string", minLength: 1, maxLength: 1e3, description: "\u66F2\u98CE\u4E0E\u914D\u5668\u6807\u7B7E\uFF08\u5FC5\u586B\uFF0C\u22641000 \u5B57\u7B26\uFF09\u3002" },
          title: { type: "string", minLength: 1, maxLength: 100, description: "\u6B4C\u66F2\u6807\u9898\uFF08\u5FC5\u586B\uFF0C\u2264100 \u5B57\u7B26\uFF09\u3002" },
          prompt: { type: "string", maxLength: 5e3, description: "\u81EA\u5B9A\u4E49\u6B4C\u8BCD\uFF08instrumental=false \u65F6\u5FC5\u586B\uFF0C\u22645000 \u5B57\u7B26\uFF1B\u7EAF\u97F3\u4E50\u65F6\u53EF\u7701\uFF09\u3002" }
        }
      },
      example: {
        title: "Soft Rain Window",
        style: "Acoustic piano ballad, gentle, warm",
        prompt: "[Verse 1]\nRaindrops fall softly on the window glass...",
        instrumental: false,
        callBackUrl: "https://example.com/suno-callback"
      }
    }
  },
  output: musicOutput,
  execution: {
    driver: "http",
    submit: {
      method: "POST",
      url: "{{config.BASE_URL}}/generate",
      headers: { Authorization: "Bearer {{secret.SUNO_API_KEY}}" },
      body: {
        model: SUNO_V6_MODEL,
        customMode: "{{input.customMode}}",
        instrumental: "{{input.instrumental?}}",
        prompt: "{{input.prompt?}}",
        style: "{{input.style?}}",
        title: "{{input.title?}}",
        callBackUrl: "{{input.callBackUrl}}",
        negativeTags: "{{input.negativeTags?}}",
        vocalGender: "{{input.vocalGender?}}",
        styleWeight: "{{input.styleWeight?}}",
        weirdnessConstraint: "{{input.weirdnessConstraint?}}",
        audioWeight: "{{input.audioWeight?}}"
      }
    },
    poll: {
      method: "GET",
      url: "{{config.BASE_URL}}/generate/record-info",
      query: { taskId: "{{remoteId}}" },
      headers: { Authorization: "Bearer {{secret.SUNO_API_KEY}}" },
      intervalMs: 1e4,
      backoff: 1.5,
      maxIntervalMs: 3e4
    }
  },
  completion: {
    mode: "poll",
    remoteId: "$.data.taskId",
    status: {
      path: "$.data.status",
      map: {
        PENDING: "running",
        TEXT_SUCCESS: "running",
        FIRST_SUCCESS: "running",
        SUCCESS: "succeeded",
        CREATE_TASK_FAILED: "failed",
        GENERATE_AUDIO_FAILED: "failed",
        CALLBACK_EXCEPTION: "failed",
        SENSITIVE_WORD_ERROR: "failed"
      }
    },
    result: {
      tracks: "$.data.response.sunoData"
    },
    error: "$.data.errorMessage"
  },
  policy: {
    idempotent: false,
    submitTimeoutMs: 6e4,
    pollTimeoutMs: 3e4,
    deadlineMs: 15 * 6e4
  },
  rules: [
    {
      text: "SunoAPI.org \u5F3A\u5236\u8981\u6C42\u4F20 callBackUrl\uFF08\u7F3A\u5931\u8FD4\u56DE HTTP 200 + code=400\uFF09\uFF0C\u5373\u4F7F\u4EC5\u8D70\u8F6E\u8BE2\u4E5F\u8981\u4F20\u5408\u6CD5 URL\uFF1B\u63D0\u4EA4\u9636\u6BB5\u4E1A\u52A1\u9519\u8BEF\u5E38\u8FD4\u56DE HTTP 200 \u4E14 data=null\uFF0CSDK \u63D0\u53D6\u4E0D\u5230 taskId \u65F6\u4F1A\u843D\u4E3A status=unknown \u5E76\u4FDD\u7559 task.debug\uFF0C\u4E0D\u4F1A\u8FDB\u5165\u6B7B\u8F6E\u8BE2\u3002",
      fields: ["callBackUrl"],
      enforcedBy: "sdk",
      verified: "2026-12-03",
      evidence: [DOC_URL5, TEST11]
    },
    {
      text: "custom \u573A\u666F\u4E0B\u5982\u679C instrumental=false\uFF0C\u6B4C\u8BCD prompt \u5FC5\u586B\uFF08\u7531\u4E0A\u6E38\u6821\u9A8C\uFF09\uFF1B\u7EAF\u97F3\u4E50\uFF08instrumental=true\uFF09\u53EF\u7701\u7565 prompt\u3002",
      scenarios: ["custom"],
      fields: ["prompt", "instrumental"],
      enforcedBy: "upstream",
      evidence: [DOC_URL5]
    }
  ],
  errors: [
    { id: "sensitive-word", match: { contains: "SENSITIVE_WORD" }, hint: "\u63D0\u793A\u8BCD\u6216\u6B4C\u8BCD\u89E6\u53D1\u654F\u611F\u8BCD\u8FC7\u6EE4\uFF0C\u8BF7\u4FEE\u6539\u5185\u5BB9\u540E\u91CD\u8BD5\u3002", nextAction: "fix_input" },
    { id: "insufficient-credits", match: { regex: "insufficient|credit|balance|429" }, hint: "SunoAPI \u79EF\u5206\u4E0D\u8DB3\u6216\u89E6\u53D1\u9650\u6D41\uFF1A\u8BF7\u68C0\u67E5\u8D26\u6237\u79EF\u5206\uFF08GET /generate/credit\uFF09\u6216\u7A0D\u540E\u91CD\u8BD5\u3002", nextAction: "ask_user" },
    { id: "auth", match: { status: [401, 403] }, hint: "SUNO_API_KEY \u65E0\u6548\u6216\u8FC7\u671F\u3002", nextAction: "ask_user" },
    { id: "outcome-unknown", match: { status: [500, 502, 503, 504] }, hint: "\u7ED3\u679C\u4E0D\u660E\uFF1A\u4EFB\u52A1\u53EF\u80FD\u5DF2\u6263\u79EF\u5206\uFF0C\u8BF7\u6838\u5BF9\u540E\u518D\u7528 resolve() \u7ED3\u5355\u3002" }
  ],
  "x-billing": {
    paid: true,
    unit: "credit",
    notes: ["\u6309\u6B21\u6263\u51CF SunoAPI \u79EF\u5206\uFF0C\u6BCF\u6B21\u751F\u6210\u901A\u5E38\u4EA7\u51FA 2 \u9996\u53D8\u4F53"]
  },
  "x-model": SUNO_V6_MODEL
});

// node_modules/@miragari/aigc-capabilities/dist/src/index.js
var capabilities = [
  seedream5Pro,
  seedream55,
  seedance25Standard,
  seedance25Flash,
  gptImage26Sunburst,
  gptImage26Flare,
  gemini3ProImage,
  gemini31FlashImage,
  geminiNanoBanana21,
  qwenImage3Pro,
  wan27ImagePro,
  wan27T2v,
  wan27I2v,
  klingV3,
  minimaxH3,
  elevenlabsV4,
  tripoV35,
  sunoV6
];

// node_modules/@miragari/aigc-router/dist/src/validator.js
var isPlainObject2 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var clone2 = (v) => JSON.parse(JSON.stringify(v));
function parseAddress2(address) {
  const idx = address.indexOf("#");
  return idx < 0 ? { id: address } : { id: address.slice(0, idx), scenario: address.slice(idx + 1) };
}
function formatAddress(id, scenario) {
  return scenario ? `${id}#${scenario}` : id;
}
function listAddresses(def) {
  if (!def.scenarios)
    return [def.id];
  return Object.keys(def.scenarios).map((sc) => `${def.id}#${sc}`);
}
function projectScenario(def, scenario) {
  if (!def.scenarios) {
    if (scenario) {
      throw new Error(`\u80FD\u529B ${def.id} \u4E0D\u5305\u542B\u573A\u666F\uFF0C\u4F46\u6536\u5230\u4E86\u573A\u666F "${scenario}"`);
    }
    return {
      address: def.id,
      capabilityId: def.id,
      schema: clone2(def.input),
      fixed: {},
      omit: [],
      checks: []
    };
  }
  const sc = scenario ? def.scenarios[scenario] : void 0;
  if (!sc) {
    const allowed = Object.keys(def.scenarios).join(", ");
    throw new Error(`\u80FD\u529B ${def.id} \u5FC5\u987B\u6307\u5B9A\u5408\u6CD5\u573A\u666F\uFF08\u53EF\u9009\uFF1A${allowed}\uFF09\uFF0C\u5F53\u524D\u6536\u5230\uFF1A"${scenario ?? ""}"`);
  }
  const baseProps = isPlainObject2(def.input.properties) ? def.input.properties : {};
  const props = { ...baseProps };
  const omit = [...sc.omit ?? []];
  for (const k of omit)
    delete props[k];
  for (const [k, v] of Object.entries(sc.input?.properties ?? {}))
    props[k] = v;
  const schema = { ...clone2(def.input), properties: clone2(props) };
  const required = sc.input?.required ?? (Array.isArray(def.input.required) ? def.input.required.filter((k) => k in props) : []);
  if (required.length)
    schema.required = [...required];
  else
    delete schema.required;
  return {
    address: `${def.id}#${scenario}`,
    capabilityId: def.id,
    scenario,
    schema,
    fixed: clone2(sc.fixed ?? {}),
    omit,
    checks: clone2(sc.checks ?? []),
    example: sc.example ? clone2(sc.example) : void 0
  };
}
function introducesProps2(node) {
  for (const k of ["$ref", "oneOf", "anyOf"]) {
    if (k in node)
      return true;
  }
  if (Array.isArray(node.allOf)) {
    for (const sub of node.allOf) {
      if (isPlainObject2(sub) && ("properties" in sub || introducesProps2(sub)))
        return true;
    }
  }
  return false;
}
function strictifySchema(schema) {
  const node = clone2(schema);
  const visit = (n) => {
    if (!isPlainObject2(n))
      return;
    const isObj2 = n.type === "object" || isPlainObject2(n.properties);
    if (isObj2 && n.additionalProperties === void 0 && !introducesProps2(n)) {
      n.additionalProperties = false;
    }
    for (const k of ["properties", "$defs", "definitions"]) {
      const m = n[k];
      if (isPlainObject2(m))
        Object.values(m).forEach(visit);
    }
    if (Array.isArray(n.prefixItems))
      n.prefixItems.forEach(visit);
    for (const k of ["items", "additionalProperties", "contains"]) {
      const s = n[k];
      if (isPlainObject2(s))
        visit(s);
      else if (Array.isArray(s))
        s.forEach(visit);
    }
  };
  visit(node);
  return node;
}
var WXH_RE = /^(\d+)x(\d+)$/;
function runChecks2(checks, input) {
  const issues = [];
  for (const c of checks) {
    if (c.kind === "count") {
      const arr = Array.isArray(input[c.field]) ? input[c.field] : [];
      const where = Object.entries(c.where ?? {});
      const n = arr.filter((it) => isPlainObject2(it) && where.every(([k, want]) => {
        const got = it[k];
        return Array.isArray(want) ? want.includes(got) : got === want;
      })).length;
      if (c.min !== void 0 && n < c.min || c.max !== void 0 && n > c.max) {
        const what = c.label ?? (where.length ? `\u5339\u914D ${JSON.stringify(c.where)} \u7684\u5143\u7D20` : "\u5143\u7D20");
        const want = c.min === c.max ? `\u6070\u597D ${c.min} \u4E2A` : c.max === void 0 ? `\u81F3\u5C11 ${c.min} \u4E2A` : c.min === void 0 || c.min === 0 ? `\u6700\u591A ${c.max} \u4E2A` : `${c.min}\u2013${c.max} \u4E2A`;
        issues.push(`\u5B57\u6BB5 "${c.field}" \u4E2D ${what} \u6570\u91CF\u5FC5\u987B\u4E3A ${want}\uFF08\u5F53\u524D ${n} \u4E2A\uFF09`);
      }
    } else if (c.kind === "pixelArea") {
      const raw = input[c.field];
      if (typeof raw !== "string")
        continue;
      const m = raw.match(WXH_RE);
      if (!m)
        continue;
      const w = Number(m[1]);
      const h = Number(m[2]);
      const area = w * h;
      const ratio = w / h;
      if (c.min !== void 0 && area < c.min) {
        issues.push(`\u5B57\u6BB5 "${c.field}"="${raw}" \u50CF\u7D20\u603B\u6570 ${area} \u4F4E\u4E8E\u4E0B\u9650 ${c.min}\uFF08\u8BF7\u589E\u5927\u5BBD\u9AD8\u6216\u6539\u7528\u6863\u4F4D\u5982 "1K"/"2K"\uFF09`);
      }
      if (c.max !== void 0 && area > c.max) {
        issues.push(`\u5B57\u6BB5 "${c.field}"="${raw}" \u50CF\u7D20\u603B\u6570 ${area} \u8D85\u8FC7\u4E0A\u9650 ${c.max}\uFF08\u8BF7\u51CF\u5C0F\u5BBD\u9AD8\uFF09`);
      }
      if (c.ratio && ratio < c.ratio[0]) {
        issues.push(`\u5B57\u6BB5 "${c.field}"="${raw}" \u5BBD\u9AD8\u6BD4 ${ratio.toFixed(2)} \u5C0F\u4E8E\u4E0B\u9650 ${c.ratio[0]}`);
      }
      if (c.ratio && ratio > c.ratio[1]) {
        issues.push(`\u5B57\u6BB5 "${c.field}"="${raw}" \u5BBD\u9AD8\u6BD4 ${ratio.toFixed(2)} \u5927\u4E8E\u4E0A\u9650 ${c.ratio[1]}`);
      }
    }
  }
  return issues;
}
var validatorCache = /* @__PURE__ */ new WeakMap();
function getCompiledValidator(def, scenario) {
  const projected = projectScenario(def, scenario);
  let perDef = validatorCache.get(def);
  if (!perDef) {
    perDef = /* @__PURE__ */ new Map();
    validatorCache.set(def, perDef);
  }
  const key = scenario ?? "";
  let validate = perDef.get(key);
  if (!validate) {
    validate = validatorEngine().compile(strictifySchema(projected.schema), "input");
    perDef.set(key, validate);
  }
  return { projected, validate };
}
function validateScenarioInput(def, scenario, rawInput) {
  if (!isPlainObject2(rawInput)) {
    return { ok: false, issues: ["input \u5FC5\u987B\u662F\u4E00\u4E2A JSON \u5BF9\u8C61"] };
  }
  let projected;
  let validate;
  try {
    ({ projected, validate } = getCompiledValidator(def, scenario));
  } catch (e) {
    return { ok: false, issues: [e instanceof Error ? e.message : String(e)] };
  }
  const cleaned = {};
  for (const [k, v] of Object.entries(rawInput)) {
    if (v !== void 0 && v !== null)
      cleaned[k] = v;
  }
  const issues = [];
  for (const k of Object.keys(projected.fixed)) {
    if (k in cleaned) {
      issues.push(`\u5B57\u6BB5 "${k}" \u5728\u573A\u666F ${projected.address} \u4E2D\u5DF2\u7531\u7CFB\u7EDF\u56FA\u5B9A\u4E3A ${JSON.stringify(projected.fixed[k])}\uFF0C\u8BF7\u4E0D\u8981\u5728 input \u4E2D\u4F20\u5165\u5B83`);
    }
  }
  for (const k of projected.omit) {
    if (k in cleaned) {
      issues.push(`\u5B57\u6BB5 "${k}" \u5728\u573A\u666F ${projected.address} \u4E2D\u4E0D\u53EF\u7528\uFF08\u5DF2 omit\uFF09\uFF0C\u8BF7\u79FB\u9664\u8BE5\u5B57\u6BB5`);
    }
  }
  const ok = validate(cleaned);
  if (!ok) {
    for (const err of validate.errors ?? []) {
      const path2 = err.instancePath ? err.instancePath.replace(/^\//, "").replace(/\//g, ".") : "(root)";
      const extra = err.keyword === "additionalProperties" && err.params?.additionalProperty ? `\uFF08\u4E0D\u5141\u8BB8\u672A\u77E5\u5B57\u6BB5 "${String(err.params.additionalProperty)}"\uFF09` : err.keyword === "enum" && Array.isArray(err.params?.allowedValues) ? `\uFF08\u5141\u8BB8\u503C\uFF1A${err.params.allowedValues.map((v) => JSON.stringify(v)).join(", ")}\uFF09` : err.keyword === "required" && err.params?.missingProperty ? `\uFF08\u7F3A\u5C11\u5FC5\u586B\u5B57\u6BB5 "${String(err.params.missingProperty)}"\uFF09` : "";
      issues.push(`${path2}: ${err.message ?? err.keyword}${extra}`);
    }
  }
  issues.push(...runChecks2(projected.checks, cleaned));
  if (issues.length > 0)
    return { ok: false, issues };
  return { ok: true, input: cleaned };
}

// node_modules/@miragari/aigc-router/dist/src/catalog.js
var CapabilityCatalog = class _CapabilityCatalog {
  byId = /* @__PURE__ */ new Map();
  defs;
  constructor(capabilities2, filterOrEnabledIds) {
    const filter = Array.isArray(filterOrEnabledIds) ? { enabledCapabilityIds: filterOrEnabledIds } : filterOrEnabledIds ?? {};
    const allow = filter.enabledCapabilityIds ? new Set(filter.enabledCapabilityIds) : void 0;
    const includeExperimental = filter.includeExperimental ?? true;
    const includeTags = filter.includeTags?.length ? new Set(filter.includeTags) : void 0;
    const excludeTags = filter.excludeTags?.length ? new Set(filter.excludeTags) : void 0;
    this.defs = capabilities2.filter((d) => {
      if (d.status === "deprecated")
        return false;
      if (!includeExperimental && d.status === "experimental")
        return false;
      if (allow && !allow.has(d.id))
        return false;
      const tags = d.tags ?? [];
      if (includeTags && !tags.some((t) => includeTags.has(t)))
        return false;
      if (excludeTags && tags.some((t) => excludeTags.has(t)))
        return false;
      return true;
    });
    for (const d of this.defs)
      this.byId.set(d.id, d);
  }
  get(id) {
    return this.byId.get(id);
  }
  /** 按请求级白名单返回交集视图（不修改原目录） */
  narrow(enabledCapabilityIds) {
    return new _CapabilityCatalog(this.defs, { enabledCapabilityIds: [...enabledCapabilityIds] });
  }
  resolve(address) {
    const { id, scenario } = parseAddress2(address);
    const def = this.byId.get(id);
    if (!def)
      return void 0;
    if (!def.scenarios) {
      if (scenario)
        return void 0;
      return { def, scenario: void 0, canonicalAddress: def.id };
    }
    if (!scenario || !(scenario in def.scenarios))
      return void 0;
    return { def, scenario, canonicalAddress: `${def.id}#${scenario}` };
  }
  allAddresses() {
    return this.defs.flatMap((d) => listAddresses(d));
  }
  /** 生成给 Step 1 路由用的紧凑目录（可限定单能力或外部粗排后的子集） */
  buildTocPrompt(onlyCapabilityId, subset) {
    const source = subset ?? this.defs;
    const list2 = onlyCapabilityId ? source.filter((d) => d.id === onlyCapabilityId) : source;
    const lines2 = [];
    for (const def of list2) {
      const tags = (def.tags ?? []).join("/");
      const billing = def["x-billing"];
      const routing = def["x-routing"];
      lines2.push(`### ${def.id} [${tags}]${billing?.unit ? ` (\u8BA1\u8D39\u5355\u4F4D: ${billing.unit})` : ""}`);
      if (def.description)
        lines2.push(def.description);
      if (routing?.whenToUse?.length) {
        lines2.push(`\u9002\u7528\uFF1A${routing.whenToUse.join("\uFF1B")}`);
      }
      if (routing?.whenNotToUse?.length) {
        lines2.push(`\u4E0D\u9002\u7528\uFF1A${routing.whenNotToUse.join("\uFF1B")}`);
      }
      if (def.scenarios) {
        lines2.push("\u53EF\u9009\u573A\u666F\uFF08\u5FC5\u987B\u4EE5 `id#scenario` \u5F62\u5F0F\u9009\u62E9\uFF09\uFF1A");
        for (const [name, sc] of Object.entries(def.scenarios)) {
          lines2.push(`- \`${def.id}#${name}\`: ${sc.summary}${sc.when ? ` \u2014\u2014 \u9002\u7528\uFF1A${sc.when}` : ""}`);
        }
      } else {
        lines2.push(`- \u552F\u4E00\u8C03\u7528\u5730\u5740\uFF1A\`${def.id}\``);
      }
      lines2.push("");
    }
    return lines2.join("\n").trim();
  }
  /** 生成给 Step 2 拼参用的单能力/单场景精准说明书 */
  buildManualPrompt(address) {
    const resolved = this.resolve(address);
    if (!resolved)
      throw new Error(`\u672A\u77E5\u80FD\u529B\u5730\u5740: ${address}`);
    const { def, scenario, canonicalAddress } = resolved;
    const projected = projectScenario(def, scenario);
    const scMeta = scenario && def.scenarios ? def.scenarios[scenario] : void 0;
    const parts = [
      `# \u76EE\u6807\u80FD\u529B\uFF1A\`${canonicalAddress}\``,
      `\u8BF4\u660E\uFF1A${scMeta ? scMeta.summary : def.description}`
    ];
    if (scMeta?.when)
      parts.push(`\u9002\u7528\u573A\u666F\uFF1A${scMeta.when}`);
    if (Object.keys(projected.fixed).length > 0) {
      parts.push(`
## \u7CFB\u7EDF\u81EA\u52A8\u56FA\u5B9A\u5B57\u6BB5\uFF08\u7981\u6B62\u51FA\u73B0\u5728\u4F60\u7684 input JSON \u4E2D\uFF09
${JSON.stringify(projected.fixed, null, 2)}`);
    }
    if (projected.omit.length > 0) {
      parts.push(`
## \u672C\u573A\u666F\u7981\u4F20\u5B57\u6BB5\uFF08omit\uFF09
${projected.omit.join(", ")}`);
    }
    parts.push(`
## \u5141\u8BB8\u7684\u5165\u53C2 JSON Schema\uFF08\u4E25\u683C\u6A21\u5F0F\uFF0C\u7981\u6B62\u4F20\u5165\u672A\u5B9A\u4E49\u5B57\u6BB5\uFF09
\`\`\`json
${JSON.stringify(projected.schema, null, 2)}
\`\`\``);
    if (projected.checks.length > 0) {
      parts.push(`
## \u989D\u5916\u5F3A\u6821\u9A8C\u89C4\u5219\uFF08checks\uFF09
\`\`\`json
${JSON.stringify(projected.checks, null, 2)}
\`\`\``);
    }
    const relevantRules = (def.rules ?? []).map((r) => typeof r === "string" ? { text: r } : r).filter((r) => !scenario || !r.scenarios || r.scenarios.includes(scenario));
    if (relevantRules.length > 0) {
      parts.push("\n## \u5173\u952E\u4E1A\u52A1\u7EA6\u675F\uFF08rules\uFF09");
      for (const r of relevantRules) {
        parts.push(`- ${r.text}`);
      }
    }
    if (projected.example) {
      parts.push(`
## \u5B98\u65B9\u793A\u4F8B input
\`\`\`json
${JSON.stringify(projected.example, null, 2)}
\`\`\``);
    }
    return parts.join("\n");
  }
  /** 将某个能力列表转为人类可读的默认 address（用于单能力无场景或指定场景） */
  defaultAddressFor(target) {
    if (!target)
      return {};
    const trimmed = target.trim();
    if (!trimmed)
      return {};
    if (this.resolve(trimmed))
      return { exact: trimmed };
    const { id } = parseAddress2(trimmed);
    const def = this.byId.get(id);
    if (!def)
      return {};
    if (!def.scenarios)
      return { exact: formatAddress(def.id) };
    return { scopeCapabilityId: def.id };
  }
};

// node_modules/@miragari/aigc-router/dist/src/vault.js
var PREFIX = {
  image: "$IMG_",
  video: "$VID_",
  audio: "$AUD_"
};
var PLACEHOLDER_RE = /\$(?:PROMPT|(?:IMG|VID|AUD)_[1-9]\d*)/g;
function createVault(opts) {
  const table = /* @__PURE__ */ new Map();
  const counters = { image: 0, video: 0, audio: 0 };
  const assets = [];
  const promptLocked = Boolean(opts.lockPrompt && opts.prompt && opts.prompt.trim().length > 0);
  if (promptLocked && opts.prompt) {
    table.set("$PROMPT", opts.prompt);
  }
  for (const a of opts.assets ?? []) {
    counters[a.kind] += 1;
    const ref = a.ref && /^\$(?:IMG|VID|AUD)_[1-9]\d*$/.test(a.ref) ? a.ref : `${PREFIX[a.kind]}${counters[a.kind]}`;
    table.set(ref, a.url);
    assets.push({
      ref,
      kind: a.kind,
      ...a.roleHint ? { roleHint: a.roleHint } : {},
      ...a.width ? { width: a.width } : {},
      ...a.height ? { height: a.height } : {},
      ...a.durationSec ? { durationSec: a.durationSec } : {},
      ...a.mimeType ? { mimeType: a.mimeType } : {},
      ...a.label ? { label: a.label } : {}
    });
  }
  const promptPreview = opts.prompt ? opts.prompt.length > 160 ? `${opts.prompt.slice(0, 160)}\u2026\uFF08\u5171 ${opts.prompt.length} \u5B57\u7B26\uFF09` : opts.prompt : void 0;
  return {
    promptLocked,
    promptPreview,
    assets,
    describeForLlm() {
      const lines2 = [];
      if (promptLocked) {
        lines2.push(`- \u9501\u5B9A\u63D0\u793A\u8BCD\u5360\u4F4D\u7B26 \`$PROMPT\`\uFF08\u5FC5\u987B\u539F\u6837\u586B\u5199 "$PROMPT" \u8FDB\u76EE\u6807\u63D0\u793A\u8BCD\u5B57\u6BB5\uFF0C\u7981\u6B62\u6539\u5199\uFF1B\u539F\u6587\u6458\u8981\uFF1A${promptPreview}\uFF09`);
      } else if (opts.prompt) {
        lines2.push(`- \u7528\u6237\u539F\u59CB\u63D0\u793A\u8BCD\uFF08\u5141\u8BB8\u6839\u636E\u8981\u6C42\u6DA6\u8272/\u7FFB\u8BD1\uFF09\uFF1A${opts.prompt}`);
      }
      if (assets.length > 0) {
        lines2.push("- \u5DF2\u4E0A\u4F20\u7D20\u6750\u5360\u4F4D\u7B26\uFF08\u5F15\u7528\u7D20\u6750\u65F6\u5FC5\u987B\u76F4\u63A5\u586B\u5199\u5360\u4F4D\u7B26\uFF0C\u7981\u6B62\u7F16\u9020 URL\uFF09\uFF1A");
        for (const m of assets) {
          const extras = [
            m.roleHint ? `\u7528\u9014=${m.roleHint}` : "",
            m.width && m.height ? `\u5C3A\u5BF8=${m.width}x${m.height}` : "",
            m.durationSec ? `\u65F6\u957F=${m.durationSec}s` : "",
            m.label ? `\u540D\u79F0=${m.label}` : ""
          ].filter(Boolean);
          lines2.push(`  - \`${m.ref}\` (${m.kind}${extras.length ? `\uFF0C${extras.join("\uFF0C")}` : ""})`);
        }
      } else {
        lines2.push('- \u5DF2\u4E0A\u4F20\u7D20\u6750\uFF1A\u65E0\uFF08\u82E5\u6240\u9009\u573A\u666F\u5FC5\u586B\u56FE\u7247/\u89C6\u9891/\u97F3\u9891\uFF0C\u8BF7\u8FD4\u56DE status="need_input" \u5411\u7528\u6237\u7D22\u53D6\uFF0C\u4E25\u7981\u7F16\u9020 example.com \u7B49\u5047\u94FE\u63A5\uFF09');
      }
      return lines2.join("\n");
    },
    hydrate(value2) {
      const issues = [];
      const visit = (node, path2) => {
        if (typeof node === "string") {
          const trimmed = node.trim();
          if (table.has(trimmed))
            return table.get(trimmed);
          let replaced = node;
          const matches = node.match(PLACEHOLDER_RE);
          if (matches) {
            for (const token of matches) {
              if (table.has(token)) {
                replaced = replaced.replaceAll(token, table.get(token));
              } else if (token === "$PROMPT") {
                issues.push(`${path2 || "input"} \u4E0D\u5E94\u586B\u5199 "$PROMPT"\uFF08\u672C\u6B21\u672A\u542F\u7528\u63D0\u793A\u8BCD\u5360\u4F4D\u7B26\uFF0C\u8BF7\u76F4\u63A5\u628A\u7528\u6237\u7684\u6587\u5B57\u63CF\u8FF0\u5199\u6210\u5B57\u7B26\u4E32\u586B\u5165\u8BE5\u5B57\u6BB5\uFF0C\u4E0D\u8981\u8FD4\u56DE need_input\uFF09`);
              } else {
                issues.push(`${path2 || "input"} \u5F15\u7528\u4E86\u4E0D\u5B58\u5728\u7684\u5360\u4F4D\u7B26 "${token}"\uFF08\u53EF\u7528\uFF1A${[...table.keys()].join(", ") || "\u65E0"}\uFF09`);
              }
            }
          }
          if (/^https?:\/\/(?:example\.com|placeholder\.|your-domain\.|fake\.)/i.test(replaced)) {
            issues.push(`${path2 || "input"} \u5305\u542B\u7F16\u9020\u7684\u5360\u4F4D\u94FE\u63A5 "${replaced}"\uFF1B\u82E5\u7F3A\u5C11\u7D20\u6750\u8BF7\u8FD4\u56DE status="need_input"`);
          }
          return replaced;
        }
        if (Array.isArray(node)) {
          return node.map((item, i) => visit(item, `${path2}[${i}]`));
        }
        if (node && typeof node === "object") {
          const out = {};
          for (const [k, v] of Object.entries(node)) {
            out[k] = visit(v, path2 ? `${path2}.${k}` : k);
          }
          return out;
        }
        return node;
      };
      const hydrated = visit(value2, "");
      if (issues.length > 0)
        return { ok: false, issues };
      return { ok: true, value: hydrated };
    }
  };
}

// node_modules/@miragari/aigc-router/dist/src/planner.js
function extractJsonObject(text) {
  const trimmed = text.trim();
  const candidates2 = [trimmed];
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence?.[1])
    candidates2.unshift(fence[1].trim());
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates2.push(trimmed.slice(firstBrace, lastBrace + 1));
  }
  for (const c of candidates2) {
    try {
      const parsed = JSON.parse(c);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return { ok: true, value: parsed };
      }
    } catch {
    }
  }
  return { ok: false, error: `LLM \u8F93\u51FA\u4E0D\u662F\u5408\u6CD5\u7684 JSON \u5BF9\u8C61\uFF08\u524D 160 \u5B57\uFF1A${trimmed.slice(0, 160)}\uFF09` };
}
var ROUTE_SYSTEM = `\u4F60\u662F AIGC \u80FD\u529B\u8DEF\u7531\u5668\u3002\u4F60\u7684\u552F\u4E00\u4EFB\u52A1\u662F\u6839\u636E\u7528\u6237\u610F\u56FE\u548C\u5DF2\u4E0A\u4F20\u7D20\u6750\uFF0C\u4ECE\u3010\u53EF\u7528\u80FD\u529B\u76EE\u5F55\u3011\u4E2D\u9009\u51FA\u6700\u5339\u914D\u7684\u80FD\u529B\u8C03\u7528\u5730\u5740\uFF08address\uFF09\uFF0C\u5E76\u53EF\u9009\u7ED9\u51FA 0\u20132 \u4E2A\u540C\u7C7B\u578B\u7684\u5907\u9009\u5730\u5740\uFF08fallbacks\uFF09\u3002

\u4E25\u683C\u8F93\u51FA\u4E00\u4E2A JSON \u5BF9\u8C61\uFF0C\u7981\u6B62\u8F93\u51FA\u4EFB\u4F55\u591A\u4F59\u6587\u5B57\uFF1A
{
  "primary": "\u80FD\u529Bid \u6216 \u80FD\u529Bid#\u573A\u666F",
  "fallbacks": ["\u5907\u9009\u5730\u57401"],
  "reason": "\u7528\u4E00\u53E5\u7B80\u6D01\u4E2D\u6587\u8BF4\u660E\u4E3A\u4EC0\u4E48\u9009\u8FD9\u4E2A\u80FD\u529B/\u573A\u666F"
}

\u9009\u62E9\u89C4\u5219\uFF1A
1. \u53EA\u80FD\u4ECE\u3010\u53EF\u7528\u80FD\u529B\u76EE\u5F55\u3011\u91CC\u9010\u5B57\u590D\u5236 address\uFF0C\u7EDD\u4E0D\u80FD\u53D1\u660E\u4E0D\u5B58\u5728\u7684 id \u6216\u573A\u666F\u3002
2. \u82E5\u7528\u6237\u8981\u6C42\u201C\u900F\u660E\u80CC\u666F / \u62A0\u56FE / PNG \u900F\u660E\u5E95\u201D\uFF0C\u4F18\u5148\u9009\u652F\u6301 rgba \u7684\u573A\u666F\u3002
3. \u82E5\u7528\u6237\u8981\u6C42\u201C\u62C6\u56FE\u5C42 / \u5206\u5C42 / PSD / \u5143\u7D20\u62C6\u89E3\u201D\uFF0C\u4F18\u5148\u9009\u652F\u6301 layers \u7684\u573A\u666F\u3002
4. \u82E5\u7528\u6237\u6CA1\u4F20\u56FE\u4F46\u60F3\u751F\u56FE/\u751F\u89C6\u9891\uFF0C\u4E0D\u8981\u9009\u5F3A\u4F9D\u8D56\u9996\u5E27\u56FE/\u539F\u56FE\u7684\u573A\u666F\uFF0C\u9664\u975E\u7528\u6237\u660E\u786E\u8BF4\u8981\u57FA\u4E8E\u67D0\u5F20\u56FE\u7F16\u8F91\u3002`;
function buildCompileSystem(promptLocked) {
  const promptRule = promptLocked ? '1. \u5360\u4F4D\u7B26\u89C4\u5219\uFF1A\u8D44\u4EA7\u6E05\u5355\u5DF2\u9501\u5B9A `$PROMPT`\uFF0C\u5FC5\u987B\u5728\u63D0\u793A\u8BCD\u5B57\u6BB5\u539F\u6837\u586B\u5199 "$PROMPT"\uFF0C\u4E25\u7981\u6539\u5199\u6216\u7FFB\u8BD1\uFF1B\u5F15\u7528\u7D20\u6750\u65F6\u5FC5\u987B\u76F4\u63A5\u586B `$IMG_1` / `$VID_1` / `$AUD_1`\uFF0C\u4E25\u7981\u7F16\u9020 example.com \u7B49\u5047 URL\u3002' : "1. \u63D0\u793A\u8BCD\u4E0E\u7D20\u6750\u89C4\u5219\uFF1A\u8BF7\u76F4\u63A5\u628A\u3010\u7528\u6237\u9700\u6C42\u3011\u4E2D\u7684\u753B\u9762/\u64CD\u4F5C\u63CF\u8FF0\uFF08\u54EA\u6015\u5F88\u7B80\u77ED\uFF0C\u4F8B\u5982\u201C\u56FE\u4E00\u56FE\u4E8C\u878D\u5408\u201D\u201C\u628A\u80CC\u666F\u6362\u6210\u6D77\u8FB9\u201D\uFF09\u4F5C\u4E3A\u5B57\u7B26\u4E32\u586B\u5165\u76EE\u6807\u63D0\u793A\u8BCD\u5B57\u6BB5\uFF0C\u7EDD\u4E0D\u8981\u4F7F\u7528\u4EFB\u4F55\u672A\u63D0\u4F9B\u7684\u5360\u4F4D\u7B26\uFF1B\u5F15\u7528\u5DF2\u4E0A\u4F20\u7D20\u6750\u65F6\u5FC5\u987B\u76F4\u63A5\u586B `$IMG_1` / `$VID_1` / `$AUD_1`\uFF0C\u4E25\u7981\u7F16\u9020 example.com \u7B49\u5047 URL\u3002";
  return `\u4F60\u662F AIGC \u53C2\u6570\u7F16\u8BD1\u5668\u3002\u8BF7\u4ED4\u7EC6\u9605\u8BFB\u3010\u80FD\u529B\u8BF4\u660E\u4E66\u3011\uFF0C\u628A\u7528\u6237\u7684\u4EBA\u8BDD\u610F\u56FE\u4E0E\u7D20\u6750\u51C6\u786E\u62FC\u88C5\u6210\u4E25\u683C\u7B26\u5408\u8BE5\u80FD\u529B JSON Schema \u7684\u53C2\u6570\u5BF9\u8C61\u3002

\u4E25\u683C\u8F93\u51FA\u4EE5\u4E0B\u4E24\u79CD JSON \u7ED3\u6784\u4E4B\u4E00\uFF08\u7981\u6B62\u8F93\u51FA\u4EFB\u4F55\u591A\u4F59\u6587\u5B57\uFF09\uFF1A

\u60C5\u51B5 1 \u2014 \u53C2\u6570\u9F50\u5168\u3001\u53EF\u4EE5\u6267\u884C\uFF08\u4F18\u5148\u9009\u62E9\uFF09\uFF1A
{
  "status": "ready",
  "input": { ... \u4E25\u683C\u7B26\u5408\u8BE5\u80FD\u529B\u5165\u53C2 Schema \u7684\u5B57\u6BB5 ... },
  "summary": "\u4E00\u53E5\u7B80\u6D01\u4E2D\u6587\u6458\u8981\uFF0C\u8BF4\u660E\u6700\u7EC8\u62FC\u51FA\u7684\u6838\u5FC3\u53C2\u6570\uFF08\u753B\u5E45/\u5C3A\u5BF8/\u6A21\u578B\u573A\u666F/\u7279\u6B8A\u5F00\u5173\u7B49\uFF09"
}

\u60C5\u51B5 2 \u2014 \u786E\u5B9E\u7F3A\u5C11\u8BE5\u573A\u666F\u786C\u6027\u5FC5\u586B\u7684\u7D20\u6750\uFF08\u4F8B\u5982\u56FE\u751F\u56FE/\u62A0\u56FE/\u5206\u5C42\u4F46\u7528\u6237\u4E00\u5F20\u56FE\u90FD\u6CA1\u4F20\uFF09\u6216\u7528\u6237\u6307\u5B9A\u7684\u786C\u53C2\u6570\u8FDD\u53CD\u6A21\u578B\u9650\u5236\u65E0\u6CD5\u81EA\u884C\u66FF\u4EE3\uFF1A
{
  "status": "need_input",
  "summary": "\u4E00\u53E5\u4E2D\u6587\u8BF4\u660E\u7F3A\u5C11\u4EC0\u4E48",
  "missing": [
    { "fieldHint": "image", "question": "\u8BF7\u4E0A\u4F20\u4E00\u5F20\u9700\u8981\u5904\u7406\u7684\u53C2\u8003\u56FE\u7247", "kind": "image" }
  ]
}

\u94C1\u5F8B\uFF1A
${promptRule}
2. \u4E0D\u8981\u56E0\u4E3A\u7528\u6237\u7684\u63CF\u8FF0\u7B80\u77ED\uFF08\u4F8B\u5982\u201C\u56FE\u4E00\u56FE\u4E8C\u878D\u5408\u201D\u201C\u6362\u6210\u52A8\u6F2B\u98CE\u201D\uFF09\u5C31\u8FD4\u56DE need_input\u2014\u2014\u53EA\u8981\u5FC5\u586B\u7D20\u6750\u5DF2\u9F50\uFF0C\u5C31\u76F4\u63A5\u7528\u7528\u6237\u7684\u63CF\u8FF0\u586B\u8FDB\u63D0\u793A\u8BCD\u5B57\u6BB5\u5E76\u8FD4\u56DE status="ready"\u3002
3. \u4E25\u7981\u4F20\u5165\u7CFB\u7EDF\u5DF2 fixed \u6216 omit \u7684\u5B57\u6BB5\uFF0C\u4E25\u7981\u4F20\u5165 Schema \u672A\u58F0\u660E\u7684\u5B57\u6BB5\u3002
4. \u672A\u88AB\u7528\u6237\u63D0\u53CA\u7684\u53EF\u9009\u53C2\u6570\u76F4\u63A5\u7701\u7565\uFF08\u8BA9\u5382\u5546\u8D70\u9ED8\u8BA4\u503C\uFF09\uFF0C\u4E0D\u8981\u80E1\u4E71\u731C\u6D4B\uFF1B\u7528\u6237\u660E\u786E\u8981\u6C42\u7684\u6761\u4EF6\uFF08\u5982\u4E0D\u8981\u6C34\u5370\u3001\u6307\u5B9A\u6BD4\u4F8B/\u5206\u8FA8\u7387/\u81EA\u5B9A\u4E49\u50CF\u7D20\u3001\u7279\u5B9A\u56FE\u5C42\u6570\u7B49\uFF09\u52A1\u5FC5\u51C6\u786E\u6620\u5C04\u3002
5. \u7279\u522B\u6CE8\u610F\u4E0D\u540C\u5382\u5546\u7684\u5C3A\u5BF8\u683C\u5F0F\uFF08\u5982 "2K"\u3001"2048x2048"\u3001"1280*720"\u3001"auto"\uFF09\u548C\u50CF\u7D20\u9762\u79EF\u9650\u5236\u3002`;
}
async function runPlan(opts) {
  const startedAt = Date.now();
  const { catalog: catalog2, request, policy } = opts;
  const llm2 = request.llm ?? opts.llm;
  const signal = request.signal;
  const mergedRouteHints = [opts.routeHints, request.routeHints].filter(Boolean).join("\n").trim();
  const mergedCompileHints = [opts.compileHints, request.compileHints].filter(Boolean).join("\n").trim();
  const lockPrompt = request.allowPromptRewrite === true ? false : policy.lockPromptByDefault;
  const vault = createVault({ prompt: request.prompt, lockPrompt, assets: request.assets });
  const trace = {
    totalDurationMs: 0,
    vaultSummary: {
      promptLocked: vault.promptLocked,
      assets: vault.assets.map((a) => ({ ref: a.ref, kind: a.kind, ...a.roleHint ? { roleHint: a.roleHint } : {} }))
    },
    compileAttempts: [],
    executionAttempts: []
  };
  const emit = request.onEvent;
  emit?.({ type: "vault", promptLocked: trace.vaultSummary.promptLocked, assets: trace.vaultSummary.assets });
  if (catalog2.defs.length === 0) {
    trace.totalDurationMs = Date.now() - startedAt;
    return { status: "failed", message: "\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u7684\u5DF2\u6CE8\u518C\u80FD\u529B", issues: ["\u80FD\u529B\u76EE\u5F55\u4E3A\u7A7A"], trace };
  }
  const targetResolution = catalog2.defaultAddressFor(request.target);
  if (request.target && !targetResolution.exact && !targetResolution.scopeCapabilityId) {
    trace.totalDurationMs = Date.now() - startedAt;
    return {
      status: "failed",
      address: request.target,
      message: `\u6307\u5B9A\u7684\u76EE\u6807\u80FD\u529B "${request.target}" \u672A\u6CE8\u518C\u6216\u4E0D\u53EF\u7528`,
      issues: [`\u53EF\u7528\u5730\u5740\uFF1A${catalog2.allAddresses().join(", ")}`],
      trace
    };
  }
  let primaryAddress = targetResolution.exact;
  let fallbacks = [];
  if (primaryAddress) {
    trace.route = {
      skipped: true,
      reason: `\u5DF2\u6307\u5B9A ${primaryAddress}\uFF0C\u8DF3\u8FC7\u8DEF\u7531`,
      primary: primaryAddress,
      fallbacks: [],
      durationMs: 0
    };
    emit?.({ type: "route_done", step: trace.route });
  } else {
    if (signal?.aborted) {
      trace.totalDurationMs = Date.now() - startedAt;
      return { status: "failed", message: "\u8BF7\u6C42\u5DF2\u53D6\u6D88\uFF08Aborted\uFF09", issues: ["Aborted"], trace };
    }
    const tRoute = Date.now();
    emit?.({ type: "route_start", scope: targetResolution.scopeCapabilityId });
    const filteredDefs = !targetResolution.scopeCapabilityId && opts.prefilter ? opts.prefilter(request, catalog2.defs) : void 0;
    const candidateDefs = filteredDefs && filteredDefs.length > 0 ? filteredDefs : catalog2.defs;
    const toc = catalog2.buildTocPrompt(targetResolution.scopeCapabilityId, candidateDefs);
    const routeSystem = mergedRouteHints ? `${ROUTE_SYSTEM}

## \u4E1A\u52A1\u65B9\u8DEF\u7531\u504F\u597D
${mergedRouteHints}` : ROUTE_SYSTEM;
    const routeUser = [
      `## \u7528\u6237\u610F\u56FE
${request.intent}`,
      `
## \u8D44\u4EA7\u4E0E\u63D0\u793A\u8BCD\u4FE1\u606F
${vault.describeForLlm()}`,
      `
## \u53EF\u7528\u80FD\u529B\u76EE\u5F55
${toc}`
    ].join("\n");
    let routeRes;
    try {
      routeRes = await llm2.complete({
        system: routeSystem,
        messages: [{ role: "user", content: routeUser }],
        jsonMode: true,
        signal
      });
    } catch (e) {
      trace.totalDurationMs = Date.now() - startedAt;
      if (signal?.aborted) {
        return {
          status: "failed",
          message: "\u8BF7\u6C42\u5DF2\u53D6\u6D88\uFF08Aborted\uFF09",
          issues: ["Aborted"],
          trace
        };
      }
      return {
        status: "failed",
        message: `\u8DEF\u7531\u9636\u6BB5\u8C03\u7528 LLM \u5931\u8D25\uFF1A${e instanceof Error ? e.message : String(e)}`,
        issues: [e instanceof Error ? e.message : String(e)],
        trace
      };
    }
    const parsed = extractJsonObject(routeRes.text);
    const candidatePrimary = parsed.ok && typeof parsed.value.primary === "string" ? parsed.value.primary.trim() : "";
    const resolvedPrimary = candidatePrimary ? catalog2.resolve(candidatePrimary) : void 0;
    if (!resolvedPrimary) {
      const allowed = targetResolution.scopeCapabilityId ? catalog2.allAddresses().filter((a) => a.startsWith(`${targetResolution.scopeCapabilityId}#`) || a === targetResolution.scopeCapabilityId) : catalog2.allAddresses();
      trace.route = {
        skipped: false,
        reason: `LLM \u8FD4\u56DE\u4E86\u65E0\u6548\u5730\u5740 "${candidatePrimary}"`,
        primary: candidatePrimary,
        fallbacks: [],
        durationMs: Date.now() - tRoute,
        usage: routeRes.usage
      };
      trace.totalDurationMs = Date.now() - startedAt;
      return {
        status: "failed",
        message: `\u8DEF\u7531\u9636\u6BB5\u672A\u9009\u51FA\u5408\u6CD5\u80FD\u529B\u5730\u5740\uFF08\u8FD4\u56DE\uFF1A"${candidatePrimary}"\uFF09`,
        issues: [`\u5408\u6CD5\u5730\u5740\u5217\u8868\uFF1A${allowed.join(", ")}`],
        trace
      };
    }
    primaryAddress = resolvedPrimary.canonicalAddress;
    const rawFallbacks = parsed.ok && Array.isArray(parsed.value.fallbacks) ? parsed.value.fallbacks : [];
    fallbacks = rawFallbacks.filter((f) => typeof f === "string").map((f) => catalog2.resolve(f.trim())?.canonicalAddress).filter((f) => Boolean(f && f !== primaryAddress));
    trace.route = {
      skipped: false,
      reason: parsed.ok && typeof parsed.value.reason === "string" ? parsed.value.reason : "\u7531 AI \u81EA\u52A8\u9009\u62E9",
      primary: primaryAddress,
      fallbacks,
      durationMs: Date.now() - tRoute,
      usage: routeRes.usage
    };
    emit?.({ type: "route_done", step: trace.route });
  }
  return compileForAddress({
    catalog: catalog2,
    llm: llm2,
    address: primaryAddress,
    fallbacks,
    request,
    vault,
    policy,
    trace,
    startedAt,
    compileHints: mergedCompileHints || void 0
  });
}
async function compileForAddress(opts) {
  const { catalog: catalog2, llm: llm2, address, fallbacks, request, vault, policy, trace, startedAt, extraContext, compileHints, isUpstreamRepair } = opts;
  const resolved = catalog2.resolve(address);
  if (!resolved) {
    trace.totalDurationMs = Date.now() - startedAt;
    return { status: "failed", address, message: `\u672A\u77E5\u80FD\u529B\u5730\u5740 "${address}"`, issues: ["\u80FD\u529B\u672A\u6CE8\u518C"], trace };
  }
  const manual = catalog2.buildManualPrompt(resolved.canonicalAddress);
  const initialUser = [
    manual,
    `
---
## \u7528\u6237\u9700\u6C42
${request.intent}`,
    `
## \u8D44\u4EA7\u4E0E\u63D0\u793A\u8BCD\u4FDD\u9669\u7BB1
${vault.describeForLlm()}`,
    extraContext ? `
## \u989D\u5916\u4E0A\u4E0B\u6587
${extraContext}` : ""
  ].filter(Boolean).join("\n");
  const messages = [{ role: "user", content: initialUser }];
  const maxAttempts = Math.max(1, 1 + policy.maxRepairAttempts);
  let lastIssues = [];
  const baseCompileSystem = buildCompileSystem(vault.promptLocked);
  const compileSystem = compileHints ? `${baseCompileSystem}

## \u4E1A\u52A1\u65B9\u62FC\u53C2\u504F\u597D
${compileHints}` : baseCompileSystem;
  const emit = request.onEvent;
  const signal = request.signal;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (signal?.aborted) {
      trace.totalDurationMs = Date.now() - startedAt;
      return { status: "failed", address: resolved.canonicalAddress, message: "\u8BF7\u6C42\u5DF2\u53D6\u6D88\uFF08Aborted\uFF09", issues: ["Aborted"], trace };
    }
    const t0 = Date.now();
    emit?.({ type: "compile_start", attempt, address: resolved.canonicalAddress, isRepair: attempt > 1 || Boolean(isUpstreamRepair) });
    let res;
    try {
      res = await llm2.complete({
        system: compileSystem,
        messages,
        jsonMode: true,
        signal
      });
    } catch (e) {
      trace.totalDurationMs = Date.now() - startedAt;
      if (signal?.aborted) {
        return { status: "failed", address: resolved.canonicalAddress, message: "\u8BF7\u6C42\u5DF2\u53D6\u6D88\uFF08Aborted\uFF09", issues: ["Aborted"], trace };
      }
      const msg = e instanceof Error ? e.message : String(e);
      trace.compileAttempts.push({
        attempt,
        address: resolved.canonicalAddress,
        status: "invalid_json",
        issues: [msg],
        durationMs: Date.now() - t0
      });
      return { status: "failed", address: resolved.canonicalAddress, message: `\u62FC\u53C2\u9636\u6BB5\u8C03\u7528 LLM \u5931\u8D25\uFF1A${msg}`, issues: [msg], trace };
    }
    messages.push({ role: "assistant", content: res.text });
    const parsed = extractJsonObject(res.text);
    if (!parsed.ok) {
      lastIssues = [parsed.error];
      const step = {
        attempt,
        address: resolved.canonicalAddress,
        status: "invalid_json",
        issues: lastIssues,
        durationMs: Date.now() - t0,
        usage: res.usage
      };
      trace.compileAttempts.push(step);
      emit?.({ type: "compile_attempt", step });
      messages.push({ role: "user", content: `\u4F60\u7684\u56DE\u590D\u65E0\u6CD5\u89E3\u6790\u4E3A JSON \u5BF9\u8C61\uFF1A${parsed.error}\u3002\u8BF7\u4E25\u683C\u53EA\u8F93\u51FA\u5408\u6CD5 JSON \u5BF9\u8C61\u3002` });
      continue;
    }
    const body = parsed.value;
    if (body.status === "need_input") {
      const missing = Array.isArray(body.missing) ? body.missing : [{ fieldHint: "input", question: String(body.summary ?? "\u8BF7\u8865\u5145\u5FC5\u8981\u4FE1\u606F"), kind: "text" }];
      const summary2 = typeof body.summary === "string" ? body.summary : "\u9700\u8981\u7528\u6237\u8865\u5145\u4FE1\u606F";
      const step = {
        attempt,
        address: resolved.canonicalAddress,
        status: "need_input",
        durationMs: Date.now() - t0,
        usage: res.usage
      };
      trace.compileAttempts.push(step);
      emit?.({ type: "compile_attempt", step, summary: summary2 });
      trace.totalDurationMs = Date.now() - startedAt;
      return { status: "need_input", address: resolved.canonicalAddress, missing, summary: summary2, trace };
    }
    const rawInput = body.input;
    const summary = typeof body.summary === "string" ? body.summary : `\u5DF2\u4E3A ${resolved.canonicalAddress} \u751F\u6210\u53C2\u6570`;
    const hydrated = vault.hydrate(rawInput);
    if (!hydrated.ok) {
      lastIssues = hydrated.issues;
      const step = {
        attempt,
        address: resolved.canonicalAddress,
        rawPlaceholderInput: rawInput && typeof rawInput === "object" ? rawInput : void 0,
        status: "validation_failed",
        issues: lastIssues,
        durationMs: Date.now() - t0,
        usage: res.usage
      };
      trace.compileAttempts.push(step);
      emit?.({ type: "compile_attempt", step });
      messages.push({
        role: "user",
        content: `\u5360\u4F4D\u7B26\u68C0\u67E5\u672A\u901A\u8FC7\uFF0C\u8BF7\u4FEE\u6B63\u540E\u91CD\u65B0\u8F93\u51FA\u5B8C\u6574 JSON\uFF1A
- ${lastIssues.join("\n- ")}`
      });
      continue;
    }
    const checked = validateScenarioInput(resolved.def, resolved.scenario, hydrated.value);
    if (!checked.ok) {
      lastIssues = checked.issues;
      const step = {
        attempt,
        address: resolved.canonicalAddress,
        rawPlaceholderInput: rawInput,
        status: "validation_failed",
        issues: lastIssues,
        durationMs: Date.now() - t0,
        usage: res.usage
      };
      trace.compileAttempts.push(step);
      emit?.({ type: "compile_attempt", step });
      messages.push({
        role: "user",
        content: `async-exec \u672C\u5730 Schema \u6821\u9A8C\u5931\u8D25\uFF0C\u8BF7\u4E25\u683C\u6309\u9519\u8BEF\u4FEE\u6B63\u540E\u91CD\u65B0\u8F93\u51FA\u5B8C\u6574 JSON\uFF1A
- ${lastIssues.join("\n- ")}`
      });
      continue;
    }
    const okStep = {
      attempt,
      address: resolved.canonicalAddress,
      rawPlaceholderInput: rawInput,
      status: "ready",
      durationMs: Date.now() - t0,
      usage: res.usage
    };
    trace.compileAttempts.push(okStep);
    emit?.({ type: "compile_attempt", step: okStep, summary });
    trace.totalDurationMs = Date.now() - startedAt;
    return {
      status: "ready",
      address: resolved.canonicalAddress,
      capabilityId: resolved.def.id,
      scenario: resolved.scenario,
      input: checked.input,
      placeholderInput: rawInput && typeof rawInput === "object" ? rawInput : {},
      summary,
      fallbacks,
      trace
    };
  }
  trace.totalDurationMs = Date.now() - startedAt;
  return {
    status: "failed",
    address: resolved.canonicalAddress,
    message: `\u7ECF\u8FC7 ${maxAttempts} \u6B21\u5C1D\u8BD5\u4ECD\u672A\u901A\u8FC7\u672C\u5730\u6821\u9A8C`,
    issues: lastIssues,
    trace
  };
}

// node_modules/@miragari/aigc-router/dist/src/ui-cards.js
var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function getUiHint(def) {
  const raw = def["x-ui"];
  return isObj(raw) ? raw : void 0;
}
function findFieldByRole(props, hint, role) {
  if (!hint?.fieldRoles)
    return void 0;
  for (const [name, r] of Object.entries(hint.fieldRoles)) {
    if (r === role && name in props)
      return { name, schema: props[name] };
  }
  return void 0;
}
var SCENARIO_LABELS = {
  generate: "\u751F\u6210 / \u878D\u5408",
  edit: "\u56FE\u751F\u56FE\u7F16\u8F91",
  layers: "\u56FE\u5C42\u62C6\u5206",
  rgba: "\u900F\u660E\u80CC\u666F (RGBA)",
  text: "\u6587\u751F",
  image: "\u56FE\u751F",
  first_frame: "\u9996\u5E27\u751F\u89C6\u9891",
  first_last_frame: "\u9996\u5C3E\u5E27\u751F\u89C6\u9891",
  reference: "\u5168\u6A21\u6001\u53C2\u8003",
  extend: "\u89C6\u9891\u5EF6\u957F",
  simple: "\u7075\u611F\u6A21\u5F0F",
  custom: "\u81EA\u5B9A\u4E49\u8BCD\u66F2"
};
function inferCategory(def) {
  const prefix = def.id.split(".")[0];
  if (prefix === "image" || prefix === "video" || prefix === "audio" || prefix === "model3d")
    return prefix;
  const tags = def.tags ?? [];
  if (tags.includes("image"))
    return "image";
  if (tags.includes("video"))
    return "video";
  if (tags.includes("audio") || tags.includes("music"))
    return "audio";
  if (tags.includes("3d") || tags.includes("model3d"))
    return "model3d";
  return "other";
}
function collectEnumStrings(prop) {
  if (!isObj(prop))
    return void 0;
  if (Array.isArray(prop.enum))
    return prop.enum.filter((v) => typeof v === "string");
  if (Array.isArray(prop.oneOf)) {
    const out = [];
    for (const branch of prop.oneOf) {
      if (isObj(branch) && Array.isArray(branch.enum)) {
        for (const v of branch.enum)
          if (typeof v === "string")
            out.push(v);
      }
    }
    return out.length ? out : void 0;
  }
  return void 0;
}
function hasPattern(prop) {
  if (!isObj(prop))
    return false;
  if (typeof prop.pattern === "string")
    return true;
  if (Array.isArray(prop.oneOf))
    return prop.oneOf.some((b) => isObj(b) && typeof b.pattern === "string");
  return false;
}
function deriveScenarioCard(def, scenarioName) {
  const projected = projectScenario(def, scenarioName);
  const uiHint = getUiHint(def);
  const hidden = new Set(uiHint?.hiddenFields ?? []);
  const rawProps = isObj(projected.schema.properties) ? projected.schema.properties : {};
  const props = {};
  for (const [k, v] of Object.entries(rawProps)) {
    if (!hidden.has(k))
      props[k] = v;
  }
  const required = new Set(Array.isArray(projected.schema.required) ? projected.schema.required : []);
  const scMeta = scenarioName && def.scenarios ? def.scenarios[scenarioName] : void 0;
  const schemaText = JSON.stringify({ ...projected.schema, properties: props });
  const rolePrompt = findFieldByRole(props, uiHint, "prompt");
  const hasPromptField = Boolean(rolePrompt) || "prompt" in props || "text" in props || "messages" in props || "contents" in props || "content" in props;
  const promptRequired = (rolePrompt ? required.has(rolePrompt.name) : false) || required.has("prompt") || required.has("text") || required.has("messages") || required.has("contents");
  const prompt = !hasPromptField ? "hidden" : promptRequired ? "required" : "optional";
  let images3;
  let videos;
  let audios;
  const roleImage = findFieldByRole(props, uiHint, "image");
  const roleVideo = findFieldByRole(props, uiHint, "video");
  const roleAudio = findFieldByRole(props, uiHint, "audio");
  if (roleImage || "image" in props || "images" in props) {
    const imgKey = roleImage?.name ?? ("image" in props ? "image" : "images");
    const imgProp = roleImage?.schema ?? props.image ?? props.images;
    const isArr = isObj(imgProp) && imgProp.type === "array";
    const maxItems = isArr && typeof imgProp.maxItems === "number" ? imgProp.maxItems : void 0;
    const oneOfMax = isObj(imgProp) && Array.isArray(imgProp.oneOf) ? imgProp.oneOf.find((b) => isObj(b) && typeof b.maxItems === "number")?.maxItems : void 0;
    const max = typeof maxItems === "number" ? maxItems : typeof oneOfMax === "number" ? Number(oneOfMax) : 1;
    const min = required.has(imgKey) || required.has("image") || required.has("images") ? 1 : 0;
    const roles = "image_tail" in props ? ["\u9996\u5E27", "\u5C3E\u5E27"] : void 0;
    images3 = { min, max: "image_tail" in props ? 2 : max, ...roles ? { roles } : {} };
  } else if ("media" in props || "content" in props || "messages" in props || "contents" in props) {
    if (/image_url|first_frame|last_frame|inlineData|"image"/.test(schemaText)) {
      const roles = [];
      if (schemaText.includes("first_frame"))
        roles.push("\u9996\u5E27");
      if (schemaText.includes("last_frame"))
        roles.push("\u5C3E\u5E27");
      if (schemaText.includes("reference_image"))
        roles.push("\u53C2\u8003\u56FE");
      const reqImg = projected.checks.some((c) => c.kind === "count" && c.min && c.min > 0 && /image|frame/i.test(JSON.stringify(c)));
      images3 = { min: reqImg ? 1 : 0, max: roles.length ? Math.max(roles.length, 4) : 4, ...roles.length ? { roles } : {} };
    }
    if (/video_url|reference_video/.test(schemaText)) {
      videos = { min: 0, max: 3 };
    }
    if (/audio_url|driving_audio|reference_audio/.test(schemaText)) {
      audios = { min: 0, max: 3 };
    }
  }
  if (!videos && roleVideo) {
    const isArr = isObj(roleVideo.schema) && roleVideo.schema.type === "array";
    const max = isArr && typeof roleVideo.schema.maxItems === "number" ? roleVideo.schema.maxItems : 1;
    videos = { min: required.has(roleVideo.name) ? 1 : 0, max };
  }
  if (!audios && roleAudio) {
    const isArr = isObj(roleAudio.schema) && roleAudio.schema.type === "array";
    const max = isArr && typeof roleAudio.schema.maxItems === "number" ? roleAudio.schema.maxItems : 1;
    audios = { min: required.has(roleAudio.name) ? 1 : 0, max };
  }
  const roleRatio = findFieldByRole(props, uiHint, "ratio");
  const roleRes = findFieldByRole(props, uiHint, "resolution");
  const ratioProp = roleRatio?.schema ?? props.ratio ?? props.aspect_ratio ?? props.aspectRatio;
  const resProp = roleRes?.schema ?? props.resolution ?? props.imageSize ?? props.size;
  const ratioPresets = collectEnumStrings(ratioProp);
  const resPresets = collectEnumStrings(resProp);
  const allowCustomSize = Boolean("size" in props && hasPattern(props.size));
  const ratio = ratioProp || allowCustomSize ? {
    show: true,
    presets: ratioPresets ?? ["1:1", "16:9", "9:16", "4:3", "3:4"]
  } : void 0;
  const resolution = resProp ? {
    show: true,
    presets: resPresets,
    allowCustomSize
  } : void 0;
  const durProp = findFieldByRole(props, uiHint, "duration")?.schema ?? props.duration;
  const duration = durProp ? {
    show: true,
    min: isObj(durProp) && typeof durProp.minimum === "number" ? durProp.minimum : void 0,
    max: isObj(durProp) && typeof durProp.maximum === "number" ? durProp.maximum : void 0,
    unit: "s"
  } : void 0;
  const countProp = findFieldByRole(props, uiHint, "count")?.schema ?? props.n;
  const count3 = countProp ? {
    show: true,
    min: isObj(countProp) && typeof countProp.minimum === "number" ? countProp.minimum : 1,
    max: isObj(countProp) && typeof countProp.maximum === "number" ? countProp.maximum : 4
  } : void 0;
  const tips = [...uiHint?.tips ?? []];
  if ("watermark" in props)
    tips.push("\u53EF\u5199\u300C\u4E0D\u8981\u6C34\u5370\u300D");
  if ("layer_decomposition_options" in props)
    tips.push("\u53EF\u5199\u300C\u62C6\u6210 N \u4E2A\u56FE\u5C42\u300D\u300C\u5F00\u542F\u6587\u5B57\u8BC6\u522B\u300D");
  if ("output_format" in props)
    tips.push(`\u8F93\u51FA\u683C\u5F0F\u53EF\u9009\uFF1A${(collectEnumStrings(props.output_format) ?? []).join("/")}`);
  if ("sequential_image_generation" in props)
    tips.push("\u53EF\u5199\u300C\u751F\u6210\u4E00\u7EC4\u8FDE\u8D2F\u7EC4\u56FE\u300D");
  if ("optimize_prompt_options" in props)
    tips.push("\u53EF\u5199\u300C\u5F00\u542F\u5FEB\u901F/\u6807\u51C6\u63D0\u793A\u8BCD\u4F18\u5316\u300D");
  if ("generate_audio" in props || "audio" in props || "sound" in props)
    tips.push("\u53EF\u5199\u300C\u5E26\u540C\u6B65\u97F3\u6548/\u4E0D\u8981\u97F3\u9891\u300D");
  if ("thinking_mode" in props)
    tips.push("\u53EF\u5199\u300C\u5F00\u542F\u601D\u8003\u6A21\u5F0F\u300D");
  if ("seed" in props)
    tips.push("\u53EF\u6307\u5B9A\u56FA\u5B9A\u968F\u673A\u79CD\u5B50\uFF08\u5982 seed 42\uFF09");
  if (allowCustomSize)
    tips.push("\u652F\u6301\u81EA\u5B9A\u4E49\u5BBD\u9AD8\u50CF\u7D20\uFF08AI \u81EA\u52A8\u5904\u7406 x/* \u683C\u5F0F\u4E0E\u9762\u79EF\u7EA6\u675F\uFF09");
  return {
    name: scenarioName ?? "default",
    address: projected.address,
    label: scenarioName ? SCENARIO_LABELS[scenarioName] ?? scenarioName : "\u9ED8\u8BA4\u6A21\u5F0F",
    description: scMeta?.summary ?? def.description ?? def.id,
    controls: {
      prompt,
      ...images3 ? { images: images3 } : {},
      ...videos ? { videos } : {},
      ...audios ? { audios } : {},
      ...ratio ? { ratio } : {},
      ...resolution ? { resolution } : {},
      ...duration ? { duration } : {},
      ...count3 ? { count: count3 } : {}
    },
    tips,
    ...projected.example ? { example: projected.example } : {}
  };
}
function buildUiCards(capabilities2) {
  return capabilities2.filter((d) => d.status !== "deprecated").map((def) => {
    const uiHint = getUiHint(def);
    const scenarios = def.scenarios ? Object.keys(def.scenarios).map((name) => deriveScenarioCard(def, name)) : [deriveScenarioCard(def, void 0)];
    const fallbackTitle = def.id.replace(/^(image|video|audio|model3d)\./, "").split("-").map((w) => w.length ? w[0].toUpperCase() + w.slice(1) : w).join(" ");
    const billing = def["x-billing"];
    const model = typeof def["x-model"] === "string" ? def["x-model"] : void 0;
    const desc = def.description ?? def.id;
    return {
      id: def.id,
      title: uiHint?.title ?? fallbackTitle,
      category: uiHint?.category ?? inferCategory(def),
      tags: def.tags ?? [],
      tagline: uiHint?.tagline ?? (desc.split("\u3002")[0] ?? desc),
      ...model ? { model } : {},
      ...billing ? { billing } : {},
      ...uiHint?.fields?.length ? { fields: uiHint.fields } : {},
      scenarios
    };
  });
}

// node_modules/@miragari/aigc-router/dist/src/router.js
var DEFAULT_FALLBACKABLE_RULES = [
  "rate-limit",
  "quota-exceeded",
  "insufficient-quota",
  "account-overdue",
  "model-not-open",
  "service-unavailable",
  "auth"
];
var DEFAULT_POLICY = {
  maxRepairAttempts: 2,
  maxUpstreamRepairAttempts: 2,
  maxFallbacks: 1,
  lockPromptByDefault: true,
  fallbackableRules: DEFAULT_FALLBACKABLE_RULES,
  defaultWaitTimeoutMs: 18e4
};
function resolveWaitTimeoutMs(explicitTimeoutMs, def, fallbackDefaultMs) {
  if (typeof explicitTimeoutMs === "number" && Number.isFinite(explicitTimeoutMs) && explicitTimeoutMs > 0) {
    return explicitTimeoutMs;
  }
  const capDeadline = def?.policy?.deadlineMs;
  if (typeof capDeadline === "number" && Number.isFinite(capDeadline) && capDeadline > 0) {
    return capDeadline;
  }
  return fallbackDefaultMs;
}
function canSafeUpstreamRepair(err) {
  if (!err || err.acceptedByUpstream !== false)
    return false;
  if (err.httpStatus !== void 0) {
    return err.httpStatus === 400 || err.httpStatus === 422;
  }
  return err.code === "VALIDATION" || err.code === "UPSTREAM_REJECTED" || err.nextAction === "fix_input";
}
function buildUpstreamRepairContext(address, attemptIndex, maxAttempts, history) {
  const rounds = history.map((h, idx) => `### \u7B2C ${idx + 1} \u6B21\u63D0\u4EA4\u5931\u8D25
- \u5DF2\u63D0\u4EA4\u53C2\u6570\uFF1A
\`\`\`json
${JSON.stringify(h.input, null, 2)}
\`\`\`
- \u4E0A\u6E38\u539F\u6837\u62A5\u9519\uFF1A${h.error}`).join("\n\n");
  return [
    `\u4E0A\u6E38\u53C2\u6570\u6821\u9A8C\u62D2\u5355\u81EA\u4FEE\u590D\uFF08\u7B2C ${attemptIndex}/${maxAttempts} \u6B21\uFF0C\u80FD\u529B\uFF1A${address}\uFF1B\u4E0A\u6E38\u660E\u786E\u672A\u63A5\u5355\u672A\u6263\u8D39\uFF09\uFF1A`,
    rounds,
    "",
    "\u4FEE\u590D\u8981\u6C42\uFF1A",
    "1. \u8BF7\u4ED4\u7EC6\u9605\u8BFB\u4E0A\u9762\u300C\u4E0A\u6E38\u539F\u6837\u62A5\u9519\u300D\u7684\u5B57\u9762\u63D0\u793A\uFF0C\u9488\u5BF9\u6027\u4FEE\u6B63\u5BFC\u81F4\u62D2\u5355\u7684\u53C2\u6570\u5B57\u6BB5\uFF08\u4F8B\u5982\u8865\u9F50\u5FC5\u9700\u7684\u8054\u52A8\u5B57\u6BB5 width/height\u3001\u8C03\u6574\u679A\u4E3E\u503C/\u5206\u8FA8\u7387/\u6BD4\u4F8B\u3001\u6216\u5220\u53BB\u51B2\u7A81\u53C2\u6570\uFF09\u3002",
    "2. \u4E25\u683C\u9075\u5B88\u80FD\u529B\u8BF4\u660E\u4E66\u7684 JSON Schema\uFF0C\u4E25\u7981\u7F16\u9020 Schema \u4E2D\u4E0D\u5B58\u5728\u7684\u5B57\u6BB5\u3002",
    "3. \u4FDD\u6301\u7528\u6237\u6838\u5FC3\u521B\u4F5C\u610F\u56FE\u4E0E\u4FDD\u9669\u7BB1\u5360\u4F4D\u7B26\uFF08\u5982 $PROMPT / $IMG_1\uFF09\u5B8C\u6574\u4E0D\u53D8\u3002"
  ].join("\n");
}
function canSafeFallback(err, fallbackRules) {
  if (!err)
    return false;
  if (err.acceptedByUpstream === true || err.acceptedByUpstream === "unknown")
    return false;
  if (err.rule && fallbackRules.has(err.rule))
    return true;
  if (err.acceptedByUpstream === false && err.nextAction !== "fix_input")
    return true;
  return false;
}
async function waitTaskWithObservability(opts) {
  const { executor, taskId, address, timeoutMs, signal, onEvent } = opts;
  let lastProgress;
  let lastStatus;
  const onUpdate = (t) => {
    if (t.id !== taskId)
      return;
    if (t.progress !== lastProgress || t.status !== lastStatus) {
      lastProgress = t.progress;
      lastStatus = t.status;
      onEvent?.({
        type: "execute_progress",
        address,
        taskId,
        status: t.status,
        ...t.progress !== void 0 ? { progress: t.progress } : {}
      });
    }
  };
  if (onEvent && typeof executor.on === "function") {
    executor.on("update", onUpdate);
  }
  const onAbort = () => {
    if (typeof executor.cancel === "function") {
      void executor.cancel(taskId).catch(() => {
      });
    }
  };
  if (signal) {
    if (signal.aborted)
      onAbort();
    else
      signal.addEventListener("abort", onAbort, { once: true });
  }
  try {
    return await executor.wait(taskId, { timeoutMs });
  } finally {
    if (onEvent && typeof executor.off === "function") {
      executor.off("update", onUpdate);
    }
    if (signal) {
      signal.removeEventListener("abort", onAbort);
    }
  }
}
function buildSubmitOptions(executionScope, clientRequestId) {
  if (executionScope === void 0 && clientRequestId === void 0)
    return void 0;
  return {
    ...executionScope !== void 0 ? { scope: executionScope } : {},
    ...clientRequestId !== void 0 ? { clientRequestId } : {}
  };
}
function createRouter(opts) {
  const catalog2 = new CapabilityCatalog(opts.capabilities, {
    enabledCapabilityIds: opts.enabledCapabilityIds,
    includeExperimental: opts.includeExperimental,
    includeTags: opts.includeTags,
    excludeTags: opts.excludeTags
  });
  const dispatchMode = opts.dispatchMode ?? "submit";
  const policy = {
    ...DEFAULT_POLICY,
    ...opts.policy ?? {},
    fallbackableRules: opts.policy?.fallbackableRules ?? DEFAULT_FALLBACKABLE_RULES
  };
  const fallbackRules = new Set(policy.fallbackableRules);
  const catalogFor = (request) => request.enabledCapabilityIds !== void 0 ? catalog2.narrow(request.enabledCapabilityIds) : catalog2;
  const emitLlmUsage = (trace, fromCompileIndex, includeRoute, executionScope) => {
    if (!opts.onLlmUsage)
      return;
    if (includeRoute && trace.route && !trace.route.skipped && trace.route.usage) {
      try {
        opts.onLlmUsage({
          stage: "route",
          usage: trace.route.usage,
          durationMs: trace.route.durationMs,
          address: trace.route.primary,
          ...executionScope ? { executionScope } : {}
        });
      } catch {
      }
    }
    for (let i = fromCompileIndex; i < trace.compileAttempts.length; i++) {
      const attempt = trace.compileAttempts[i];
      if (!attempt?.usage)
        continue;
      try {
        opts.onLlmUsage({
          stage: attempt.attempt > 1 ? "repair" : "compile",
          usage: attempt.usage,
          durationMs: attempt.durationMs,
          address: attempt.address,
          ...executionScope ? { executionScope } : {}
        });
      } catch {
      }
    }
  };
  const runBeforeDispatch = async (args) => {
    if (!opts.beforeDispatch) {
      return {
        ok: true,
        input: args.input,
        executionScope: args.executionScope,
        clientRequestId: args.clientRequestId
      };
    }
    const { id: capabilityId, scenario } = parseAddress2(args.address);
    const decision = await opts.beforeDispatch({
      address: args.address,
      capabilityId,
      ...scenario !== void 0 ? { scenario } : {},
      input: args.input,
      ...args.executionScope ? { executionScope: { ...args.executionScope } } : {},
      ...args.clientRequestId !== void 0 ? { clientRequestId: args.clientRequestId } : {},
      isReplay: args.isReplay,
      fallbackIndex: args.fallbackIndex,
      ...args.request ? { request: args.request } : {}
    });
    if (!decision) {
      return {
        ok: true,
        input: args.input,
        executionScope: args.executionScope,
        clientRequestId: args.clientRequestId
      };
    }
    if (decision.abort) {
      return { ok: false, error: decision.abort };
    }
    const nextScope = decision.executionScope ? { ...args.executionScope ?? {}, ...decision.executionScope } : args.executionScope;
    return {
      ok: true,
      input: decision.input ?? args.input,
      executionScope: nextScope,
      clientRequestId: decision.clientRequestId ?? args.clientRequestId
    };
  };
  return {
    catalog: catalog2,
    uiCards() {
      return buildUiCards(catalog2.defs);
    },
    async plan(request) {
      const plan = await runPlan({
        catalog: catalogFor(request),
        llm: request.llm ?? opts.llm,
        request,
        policy,
        routeHints: opts.routeHints,
        compileHints: opts.compileHints,
        prefilter: opts.prefilter
      });
      emitLlmUsage(plan.trace, 0, true, request.executionScope);
      return plan;
    },
    async dispatch(request) {
      const startedAt = Date.now();
      const activeCatalog = catalogFor(request);
      const plan = await runPlan({
        catalog: activeCatalog,
        llm: request.llm ?? opts.llm,
        request,
        policy,
        routeHints: opts.routeHints,
        compileHints: opts.compileHints,
        prefilter: opts.prefilter
      });
      emitLlmUsage(plan.trace, 0, true, request.executionScope);
      if (plan.status === "need_input") {
        return { status: "need_input", needInput: plan, address: plan.address, summary: plan.summary, trace: plan.trace };
      }
      if (plan.status === "failed") {
        return {
          status: "failed",
          address: plan.address,
          error: { code: "PLAN_FAILED", message: plan.message, issues: plan.issues },
          trace: plan.trace
        };
      }
      if (!opts.executor) {
        return {
          status: "failed",
          plan,
          address: plan.address,
          input: plan.input,
          summary: plan.summary,
          error: { code: "NO_EXECUTOR", message: "\u672A\u914D\u7F6E async-exec executor\uFF0C\u8BF7\u6539\u7528 plan() \u6216\u4F20\u5165 executor" },
          trace: plan.trace
        };
      }
      const pre = await runBeforeDispatch({
        address: plan.address,
        input: plan.input,
        executionScope: request.executionScope,
        clientRequestId: request.clientRequestId,
        isReplay: false,
        fallbackIndex: 0,
        request
      });
      if (!pre.ok) {
        plan.trace.totalDurationMs = Date.now() - startedAt;
        return {
          status: "failed",
          plan,
          address: plan.address,
          input: plan.input,
          summary: plan.summary,
          error: pre.error,
          trace: plan.trace
        };
      }
      const submitOpts = buildSubmitOptions(pre.executionScope, pre.clientRequestId);
      request.onEvent?.({ type: "execute_start", address: plan.address });
      let taskId;
      let task;
      if (dispatchMode === "submitNow" && typeof opts.executor.submitNow === "function") {
        task = submitOpts ? await opts.executor.submitNow(plan.address, pre.input, submitOpts) : await opts.executor.submitNow(plan.address, pre.input);
        taskId = task.id;
      } else {
        const res = submitOpts ? await opts.executor.submit(plan.address, pre.input, submitOpts) : await opts.executor.submit(plan.address, pre.input);
        taskId = res.taskId;
      }
      request.onEvent?.({ type: "execute_submitted", address: plan.address, taskId });
      plan.trace.totalDurationMs = Date.now() - startedAt;
      return {
        status: "submitted",
        plan,
        address: plan.address,
        input: pre.input,
        summary: plan.summary,
        taskId,
        ...task ? { task } : {},
        trace: plan.trace
      };
    },
    async dispatchReplay(address, input, replayOpts) {
      const startedAt = Date.now();
      const trace = {
        totalDurationMs: 0,
        vaultSummary: { promptLocked: false, assets: [] },
        compileAttempts: [],
        executionAttempts: []
      };
      if (!opts.executor) {
        trace.totalDurationMs = Date.now() - startedAt;
        return {
          status: "failed",
          address,
          input,
          error: { code: "NO_EXECUTOR", message: "\u672A\u914D\u7F6E async-exec executor\uFF0C\u65E0\u6CD5\u6267\u884C dispatchReplay" },
          trace
        };
      }
      const pre = await runBeforeDispatch({
        address,
        input,
        executionScope: replayOpts?.executionScope,
        clientRequestId: replayOpts?.clientRequestId,
        isReplay: true,
        fallbackIndex: 0
      });
      if (!pre.ok) {
        trace.totalDurationMs = Date.now() - startedAt;
        return {
          status: "failed",
          address,
          input,
          error: pre.error,
          trace
        };
      }
      const resolved = catalog2.resolve(address);
      if (resolved) {
        const check = validateScenarioInput(resolved.def, resolved.scenario, pre.input);
        if (!check.ok) {
          trace.totalDurationMs = Date.now() - startedAt;
          return {
            status: "failed",
            address,
            input: pre.input,
            error: {
              code: "VALIDATION_FAILED",
              message: `\u53C2\u6570\u6821\u9A8C\u5931\u8D25: ${check.issues.join("; ")}`,
              issues: check.issues
            },
            trace
          };
        }
      }
      const submitOpts = buildSubmitOptions(pre.executionScope, pre.clientRequestId);
      replayOpts?.onEvent?.({ type: "execute_start", address, isReplay: true });
      let taskId;
      let task;
      if (dispatchMode === "submitNow" && typeof opts.executor.submitNow === "function") {
        task = submitOpts ? await opts.executor.submitNow(address, pre.input, submitOpts) : await opts.executor.submitNow(address, pre.input);
        taskId = task.id;
      } else {
        const res = submitOpts ? await opts.executor.submit(address, pre.input, submitOpts) : await opts.executor.submit(address, pre.input);
        taskId = res.taskId;
      }
      replayOpts?.onEvent?.({ type: "execute_submitted", address, taskId, isReplay: true });
      trace.totalDurationMs = Date.now() - startedAt;
      return {
        status: "submitted",
        address,
        input: pre.input,
        taskId,
        ...task ? { task } : {},
        trace
      };
    },
    async pollTask(taskId, pollOpts) {
      if (!opts.executor)
        return void 0;
      if (typeof opts.executor.pollOnce === "function") {
        return pollOpts ? await opts.executor.pollOnce(taskId, pollOpts) : await opts.executor.pollOnce(taskId);
      }
      if (typeof opts.executor.get === "function") {
        return await opts.executor.get(taskId);
      }
      return void 0;
    },
    async cancelTask(taskId) {
      if (!opts.executor || typeof opts.executor.cancel !== "function")
        return void 0;
      return await opts.executor.cancel(taskId);
    },
    async replay(address, input, replayOpts) {
      const startedAt = Date.now();
      const trace = {
        totalDurationMs: 0,
        vaultSummary: { promptLocked: false, assets: [] },
        compileAttempts: [],
        executionAttempts: []
      };
      if (!opts.executor) {
        trace.totalDurationMs = Date.now() - startedAt;
        return {
          status: "failed",
          address,
          input,
          error: { code: "NO_EXECUTOR", message: "\u672A\u914D\u7F6E async-exec executor\uFF0C\u65E0\u6CD5\u6267\u884C replay" },
          trace
        };
      }
      const def = catalog2.resolve(address)?.def;
      const waitTimeoutMs = resolveWaitTimeoutMs(replayOpts?.waitTimeoutMs, def, policy.defaultWaitTimeoutMs);
      const pre = await runBeforeDispatch({
        address,
        input,
        executionScope: replayOpts?.executionScope,
        clientRequestId: replayOpts?.clientRequestId,
        isReplay: true,
        fallbackIndex: 0
      });
      if (!pre.ok) {
        trace.totalDurationMs = Date.now() - startedAt;
        return {
          status: "failed",
          address,
          input,
          error: pre.error,
          trace
        };
      }
      const submitOpts = buildSubmitOptions(pre.executionScope, pre.clientRequestId);
      const tExec = Date.now();
      replayOpts?.onEvent?.({ type: "execute_start", address, isReplay: true });
      let taskId;
      let immediateTask;
      if (dispatchMode === "submitNow" && typeof opts.executor.submitNow === "function") {
        immediateTask = submitOpts ? await opts.executor.submitNow(address, pre.input, submitOpts) : await opts.executor.submitNow(address, pre.input);
        taskId = immediateTask.id;
      } else {
        const res = submitOpts ? await opts.executor.submit(address, pre.input, submitOpts) : await opts.executor.submit(address, pre.input);
        taskId = res.taskId;
      }
      replayOpts?.onEvent?.({ type: "execute_submitted", address, taskId, isReplay: true });
      const task = immediateTask && isTerminal(immediateTask.status) ? immediateTask : await waitTaskWithObservability({
        executor: opts.executor,
        taskId,
        address,
        timeoutMs: waitTimeoutMs,
        signal: replayOpts?.signal,
        onEvent: replayOpts?.onEvent
      });
      const status = task?.status === "succeeded" ? "succeeded" : task?.status === "unknown" ? "unknown" : "failed";
      const step = {
        address,
        taskId,
        status,
        ...task?.error ? { error: task.error } : {},
        durationMs: Date.now() - tExec
      };
      trace.executionAttempts.push(step);
      replayOpts?.onEvent?.({ type: "execute_done", step });
      trace.totalDurationMs = Date.now() - startedAt;
      return {
        status,
        address,
        input,
        taskId,
        task,
        ...task?.error ? { error: task.error } : {},
        trace
      };
    },
    async run(request) {
      const startedAt = Date.now();
      const activeCatalog = catalogFor(request);
      const plan = await runPlan({
        catalog: activeCatalog,
        llm: request.llm ?? opts.llm,
        request,
        policy,
        routeHints: opts.routeHints,
        compileHints: opts.compileHints,
        prefilter: opts.prefilter
      });
      emitLlmUsage(plan.trace, 0, true, request.executionScope);
      if (plan.status === "need_input") {
        return { status: "need_input", needInput: plan, address: plan.address, summary: plan.summary, trace: plan.trace };
      }
      if (plan.status === "failed") {
        return {
          status: "failed",
          address: plan.address,
          error: { code: "PLAN_FAILED", message: plan.message, issues: plan.issues },
          trace: plan.trace
        };
      }
      if (!opts.executor) {
        return {
          status: "failed",
          plan,
          address: plan.address,
          input: plan.input,
          summary: plan.summary,
          error: { code: "NO_EXECUTOR", message: "\u672A\u914D\u7F6E async-exec executor\uFF0C\u8BF7\u6539\u7528 plan() \u6216\u4F20\u5165 executor" },
          trace: plan.trace
        };
      }
      const allowFallback = request.allowFallback ?? policy.maxFallbacks > 0;
      const llm2 = request.llm ?? opts.llm;
      const lockPrompt = request.allowPromptRewrite === true ? false : policy.lockPromptByDefault;
      const vault = createVault({ prompt: request.prompt, lockPrompt, assets: request.assets });
      let currentPlan = plan;
      const tried = /* @__PURE__ */ new Set([currentPlan.address]);
      const fallbackQueue = [...currentPlan.fallbacks];
      let fallbackUsed = 0;
      let upstreamRepairUsed = 0;
      let upstreamRepairHistory = [];
      while (true) {
        const currentDef = activeCatalog.resolve(currentPlan.address)?.def;
        const waitTimeoutMs = resolveWaitTimeoutMs(request.waitTimeoutMs, currentDef, policy.defaultWaitTimeoutMs);
        const attemptClientReqId = request.clientRequestId !== void 0 ? fallbackUsed === 0 && upstreamRepairUsed === 0 ? request.clientRequestId : `${request.clientRequestId}${fallbackUsed > 0 ? `:fb${fallbackUsed}` : ""}${upstreamRepairUsed > 0 ? `:ur${upstreamRepairUsed}` : ""}` : void 0;
        const pre = await runBeforeDispatch({
          address: currentPlan.address,
          input: currentPlan.input,
          executionScope: request.executionScope,
          clientRequestId: attemptClientReqId,
          isReplay: false,
          fallbackIndex: fallbackUsed,
          request
        });
        if (!pre.ok) {
          plan.trace.totalDurationMs = Date.now() - startedAt;
          return {
            status: "failed",
            plan: currentPlan,
            address: currentPlan.address,
            input: currentPlan.input,
            summary: currentPlan.summary,
            error: pre.error,
            trace: plan.trace
          };
        }
        const submitOpts = buildSubmitOptions(pre.executionScope, pre.clientRequestId);
        const tExec = Date.now();
        request.onEvent?.({ type: "execute_start", address: currentPlan.address });
        let taskId;
        let immediateTask;
        if (dispatchMode === "submitNow" && typeof opts.executor.submitNow === "function") {
          immediateTask = submitOpts ? await opts.executor.submitNow(currentPlan.address, pre.input, submitOpts) : await opts.executor.submitNow(currentPlan.address, pre.input);
          taskId = immediateTask.id;
        } else {
          const res = submitOpts ? await opts.executor.submit(currentPlan.address, pre.input, submitOpts) : await opts.executor.submit(currentPlan.address, pre.input);
          taskId = res.taskId;
        }
        request.onEvent?.({ type: "execute_submitted", address: currentPlan.address, taskId });
        const task = immediateTask && isTerminal(immediateTask.status) ? immediateTask : await waitTaskWithObservability({
          executor: opts.executor,
          taskId,
          address: currentPlan.address,
          timeoutMs: waitTimeoutMs,
          signal: request.signal,
          onEvent: request.onEvent
        });
        if (task?.status === "succeeded") {
          const step = {
            address: currentPlan.address,
            taskId,
            status: "succeeded",
            durationMs: Date.now() - tExec
          };
          plan.trace.executionAttempts.push(step);
          request.onEvent?.({ type: "execute_done", step });
          plan.trace.totalDurationMs = Date.now() - startedAt;
          return {
            status: "succeeded",
            plan: currentPlan,
            address: currentPlan.address,
            input: currentPlan.input,
            summary: currentPlan.summary,
            taskId,
            task,
            trace: plan.trace
          };
        }
        if (task?.status === "unknown") {
          const step = {
            address: currentPlan.address,
            taskId,
            status: "unknown",
            error: task.error,
            durationMs: Date.now() - tExec
          };
          plan.trace.executionAttempts.push(step);
          request.onEvent?.({ type: "execute_done", step });
          plan.trace.totalDurationMs = Date.now() - startedAt;
          return {
            status: "unknown",
            plan: currentPlan,
            address: currentPlan.address,
            input: currentPlan.input,
            summary: currentPlan.summary,
            taskId,
            task,
            error: task.error,
            trace: plan.trace
          };
        }
        const err = task?.error;
        const canUpstreamRepair = !request.signal?.aborted && upstreamRepairUsed < policy.maxUpstreamRepairAttempts && canSafeUpstreamRepair(err);
        if (canUpstreamRepair && err) {
          const nextRepairIndex = upstreamRepairUsed + 1;
          const repairReason = `\u4E0A\u6E38\u53C2\u6570\u62D2\u5355\u672A\u6263\u8D39 (${err.httpStatus ?? err.code})\uFF0C\u7B2C ${nextRepairIndex}/${policy.maxUpstreamRepairAttempts} \u6B21\u56DE\u704C\u62A5\u9519\u81EA\u4FEE`;
          const failStep2 = {
            address: currentPlan.address,
            taskId,
            status: "failed",
            error: err,
            upstreamRepairTriggered: true,
            upstreamRepairReason: repairReason,
            durationMs: Date.now() - tExec
          };
          plan.trace.executionAttempts.push(failStep2);
          request.onEvent?.({ type: "execute_done", step: failStep2 });
          upstreamRepairUsed = nextRepairIndex;
          upstreamRepairHistory.push({
            input: currentPlan.placeholderInput,
            error: err.hint ? `${err.message}\uFF08\u63D0\u793A\uFF1A${err.hint}\uFF09` : err.message
          });
          const beforeCompileLen2 = plan.trace.compileAttempts.length;
          const repairedPlan = await compileForAddress({
            catalog: activeCatalog,
            llm: llm2,
            address: currentPlan.address,
            fallbacks: currentPlan.fallbacks,
            request,
            vault,
            policy,
            trace: plan.trace,
            startedAt,
            compileHints: [opts.compileHints, request.compileHints].filter(Boolean).join("\n").trim() || void 0,
            extraContext: buildUpstreamRepairContext(currentPlan.address, upstreamRepairUsed, policy.maxUpstreamRepairAttempts, upstreamRepairHistory),
            isUpstreamRepair: true
          });
          emitLlmUsage(plan.trace, beforeCompileLen2, false, request.executionScope);
          if (repairedPlan.status === "ready") {
            currentPlan = repairedPlan;
            continue;
          }
          if (repairedPlan.status === "need_input") {
            plan.trace.totalDurationMs = Date.now() - startedAt;
            return {
              status: "need_input",
              needInput: repairedPlan,
              address: repairedPlan.address,
              summary: repairedPlan.summary,
              trace: plan.trace
            };
          }
          plan.trace.totalDurationMs = Date.now() - startedAt;
          return {
            status: "failed",
            plan: currentPlan,
            address: currentPlan.address,
            input: currentPlan.input,
            summary: currentPlan.summary,
            taskId,
            task,
            error: err,
            trace: plan.trace
          };
        }
        const canFallback = !request.signal?.aborted && allowFallback && fallbackUsed < policy.maxFallbacks && canSafeFallback(err, fallbackRules);
        let nextAddress = canFallback ? fallbackQueue.find((addr) => !tried.has(addr)) : void 0;
        if (nextAddress && opts.canFallback) {
          const permitted = await opts.canFallback({
            address: currentPlan.address,
            nextAddress,
            error: err,
            fallbackUsed,
            request
          });
          if (!permitted)
            nextAddress = void 0;
        }
        const reasonTag = err?.rule ?? err?.code ?? "unknown_error";
        const failStep = {
          address: currentPlan.address,
          taskId,
          status: "failed",
          error: err,
          fallbackTriggered: Boolean(nextAddress),
          ...nextAddress ? { fallbackReason: `\u4E0A\u6E38\u672A\u6263\u8D39\u5931\u8D25 (${reasonTag})\uFF0C\u81EA\u52A8\u5207\u6362\u81F3 ${nextAddress}` } : {},
          durationMs: Date.now() - tExec
        };
        plan.trace.executionAttempts.push(failStep);
        request.onEvent?.({ type: "execute_done", step: failStep });
        if (!nextAddress) {
          plan.trace.totalDurationMs = Date.now() - startedAt;
          return {
            status: "failed",
            plan: currentPlan,
            address: currentPlan.address,
            input: currentPlan.input,
            summary: currentPlan.summary,
            taskId,
            task,
            error: err ?? { code: "EXECUTION_FAILED", message: "\u4EFB\u52A1\u6267\u884C\u5931\u8D25" },
            trace: plan.trace
          };
        }
        tried.add(nextAddress);
        fallbackUsed += 1;
        const beforeCompileLen = plan.trace.compileAttempts.length;
        const nextPlan = await compileForAddress({
          catalog: activeCatalog,
          llm: llm2,
          address: nextAddress,
          fallbacks: fallbackQueue.filter((a) => !tried.has(a)),
          request,
          vault,
          policy,
          trace: plan.trace,
          startedAt,
          compileHints: [opts.compileHints, request.compileHints].filter(Boolean).join("\n").trim() || void 0,
          extraContext: `\u5907\u9009\u5BB9\u707E\uFF1A\u539F\u80FD\u529B ${currentPlan.address} \u56E0 "${reasonTag}" \u5931\u8D25\uFF08${err?.message ?? ""}\uFF09\uFF0C\u73B0\u5728\u6539\u4E3A\u4F7F\u7528 ${nextAddress} \u5B8C\u6210\u540C\u6837\u9700\u6C42\u3002`
        });
        emitLlmUsage(plan.trace, beforeCompileLen, false, request.executionScope);
        if (nextPlan.status !== "ready") {
          plan.trace.totalDurationMs = Date.now() - startedAt;
          return {
            status: "failed",
            address: nextAddress,
            error: {
              code: "FALLBACK_PLAN_FAILED",
              message: nextPlan.status === "failed" ? nextPlan.message : nextPlan.summary
            },
            trace: plan.trace
          };
        }
        currentPlan = nextPlan;
        upstreamRepairUsed = 0;
        upstreamRepairHistory = [];
      }
    }
  };
}

// node_modules/@miragari/aigc-router/dist/src/llm/base.js
function flattenMessagesToPrompt(system, messages) {
  const sections = [];
  if (system.trim()) {
    sections.push(`\u3010\u7CFB\u7EDF\u6307\u4EE4\u3011
${system.trim()}`);
  }
  if (messages.length === 1 && messages[0].role === "user") {
    sections.push(`\u3010\u4EFB\u52A1\u8F93\u5165\u3011
${messages[0].content}`);
  } else {
    const turns = messages.map((m) => `${m.role === "user" ? "\u7528\u6237" : "\u52A9\u624B"}\uFF1A
${m.content}`);
    sections.push(`\u3010\u5BF9\u8BDD\u4E0A\u4E0B\u6587\u3011
${turns.join("\n\n")}`);
  }
  return sections.join("\n\n");
}
function isCompleteResponse(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v) && typeof v.text === "string";
}
var BaseLlmClient = class {
  /** 供 aigc-router 内部调用的统一入口（模板方法：自动拼装 prompt + 标准化输出） */
  async complete(req) {
    const invokeInput = {
      ...req,
      prompt: flattenMessagesToPrompt(req.system, req.messages)
    };
    const raw = await this.invoke(invokeInput);
    if (typeof raw === "string") {
      return { text: raw, model: this.name };
    }
    if (isCompleteResponse(raw)) {
      return { model: this.name, ...raw };
    }
    if (raw && typeof raw === "object") {
      return { text: JSON.stringify(raw), model: this.name };
    }
    throw new Error(`LLM "${this.name}" \u8FD4\u56DE\u4E86\u65E0\u6CD5\u8BC6\u522B\u7684\u7ED3\u679C\u7C7B\u578B: ${typeof raw}`);
  }
};
var FunctionLlmClient = class extends BaseLlmClient {
  name;
  fn;
  constructor(name, fn) {
    super();
    this.name = name;
    this.fn = fn;
  }
  invoke(input) {
    return this.fn(input);
  }
};
function createLlmClient(name, fn) {
  return new FunctionLlmClient(name, fn);
}

// src/artifacts.ts
import { lookup } from "node:dns/promises";
import { createWriteStream } from "node:fs";
import { open, rename, rm, writeFile } from "node:fs/promises";
import { isIP } from "node:net";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

// src/errors.ts
var UserError = class extends Error {
};
function publicMessage(error) {
  if (error instanceof UserError) return error.message;
  const message = error instanceof Error ? error.message : "";
  return /^[一-鿿]/.test(message) && !/(?:https?:|bearer|data:|sk-|[a-z0-9_-]{40,})/i.test(message) ? message.slice(0, 250) : "\u8BF7\u6C42\u672A\u5B8C\u6210\uFF0C\u8BF7\u68C0\u67E5\u8FDE\u63A5\u3001\u6A21\u578B\u548C\u53C2\u6570";
}

// src/artifacts.ts
var maxResultBytes = 300 * 1024 * 1024;
function outputs(result) {
  const items = [];
  const url = (value2, mime) => {
    if (typeof value2 === "string" && value2.startsWith("https://")) items.push({ url: value2, mime });
  };
  const data = (value2, mime) => {
    if (typeof value2 === "string" && value2) items.push({ data: value2.replace(/^data:[^,]+,/, ""), mime });
  };
  const list2 = (v) => Array.isArray(v) ? v : [];
  for (const part of list2(result?.data)) {
    if (typeof part?.b64_json === "string" && part.b64_json.trim()) data(part.b64_json, "image/png");
    else url(part?.url, "image/png");
  }
  for (const c of list2(result?.candidates))
    for (const part of list2(c?.content?.parts)) {
      const file = part?.inlineData ?? part?.inline_data;
      const mime = file?.mimeType ?? file?.mime_type;
      if (file) data(file.data, typeof mime === "string" && mime.startsWith("image/") ? mime : "image/png");
    }
  for (const c of list2(result?.output?.choices))
    for (const part of list2(c?.message?.content)) url(part?.image, "image/png");
  url(result?.video_url, "video/mp4");
  for (const video of list2(result?.videos)) url(video?.url, "video/mp4");
  url(result?.model_url, "model/gltf-binary");
  for (const track of list2(result?.tracks)) url(track?.audioUrl || track?.audio_url, "audio/mpeg");
  data(result?.audio_base64, "audio/mpeg");
  if (typeof result?.text === "string") data(Buffer.from(result.text).toString("base64"), "text/plain");
  return items;
}
var privateAddress = /^(0\.|10\.|127\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|::|f[cd]|fe80:)/i;
var extensions = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "model/gltf-binary": "glb",
  "text/plain": "txt"
};
async function saveSource(source, base, send2) {
  const temp = base + ".part";
  let mime = source.mime;
  let size = 0;
  try {
    if (source.data) {
      const bytes = Buffer.from(source.data, "base64");
      size = bytes.length;
      await writeFile(temp, bytes, { mode: 384 });
    } else {
      const target = new URL(source.url);
      if (target.protocol !== "https:" || target.username || target.password || isIP(target.hostname) || target.hostname.includes(":"))
        throw new UserError("\u7ED3\u679C\u94FE\u63A5\u65E0\u6548");
      const hosts = await lookup(target.hostname, { all: true });
      if (hosts.some(({ address }) => privateAddress.test(address))) throw new UserError("\u7ED3\u679C\u5730\u5740\u4E0D\u662F\u516C\u7F51\u5730\u5740");
      const response = await send2(target, { redirect: "error", signal: AbortSignal.timeout(3e5) });
      if (!response.ok || !response.body) throw new UserError("\u4E0B\u8F7D\u7ED3\u679C\u5931\u8D25 HTTP " + response.status);
      const limit = new Transform({
        transform(chunk, _, done) {
          size += chunk.length;
          done(size > maxResultBytes ? new UserError("\u7ED3\u679C\u8D85\u8FC7 300 MiB\uFF0C\u672A\u4E0B\u8F7D") : null, chunk);
        }
      });
      await pipeline(Readable.fromWeb(response.body), limit, createWriteStream(temp, { mode: 384 }));
      const type = response.headers.get("content-type")?.split(";")[0];
      if (type?.startsWith(mime.split("/")[0] + "/")) mime = type;
    }
    if (!size) throw new UserError("\u751F\u6210\u7ED3\u679C\u4E3A\u7A7A");
    const head = Buffer.alloc(12);
    const handle = await open(temp, "r");
    await handle.read(head, 0, 12, 0);
    await handle.close();
    if (head[0] === 255 && head[1] === 216) mime = "image/jpeg";
    if (head.toString("ascii", 8, 12) === "WEBP") mime = "image/webp";
    const path2 = base + "." + (extensions[mime] ?? "bin");
    await rename(temp, path2);
    return { path: path2, mime, bytes: size };
  } finally {
    await rm(temp, { force: true });
  }
}

// src/connections.ts
import { randomUUID } from "node:crypto";

// src/labels.ts
var providerLabels = {
  ARK_API_KEY: "\u706B\u5C71\u65B9\u821F",
  OPENAI_API_KEY: "OpenAI",
  GEMINI_API_KEY: "Google Gemini",
  DASHSCOPE_API_KEY: "\u963F\u91CC\u4E91\u767E\u70BC",
  KLING_TOKEN: "\u53EF\u7075",
  MINIMAX_API_KEY: "MiniMax",
  ELEVENLABS_API_KEY: "ElevenLabs",
  TRIPO_API_KEY: "Tripo3D",
  SUNO_API_KEY: "Suno"
};
var capabilityLabels = {
  "image.seedream-5-pro": "Seedream 5 Pro",
  "image.seedream-5-5": "Seedream 5.5",
  "video.seedance-2-5": "Seedance 2.5",
  "video.seedance-2-5-flash": "Seedance 2.5 Flash",
  "image.gpt-image-2-6-sunburst": "GPT Image 2.6 Sunburst",
  "image.gpt-image-2-6-flare": "GPT Image 2.6 Flare",
  "image.gemini-3-pro-image": "Gemini 3 Pro Image",
  "image.gemini-3-1-flash-image": "Gemini 3.1 Flash Image",
  "image.gemini-nano-banana-2-1": "Nano Banana 2.1",
  "image.qwen-image-3-pro": "Qwen Image 3 Pro",
  "image.wan-2-7-image-pro": "\u4E07\u76F8 2.7 Image Pro",
  "video.wan-2-7-t2v": "\u4E07\u76F8 2.7 \u6587\u751F\u89C6\u9891",
  "video.wan-2-7-i2v": "\u4E07\u76F8 2.7 \u56FE\u751F\u89C6\u9891",
  "video.kling-v3": "\u53EF\u7075 V3",
  "video.minimax-h3": "MiniMax H3",
  "audio.elevenlabs-v4": "ElevenLabs V4",
  "audio.suno-v6": "Suno V6",
  "model3d.tripo-v3-5": "Tripo 3.5"
};
var label = (id) => capabilityLabels[id.split("#")[0]] ?? id.split("#")[0];

// src/connections.ts
var authModes = ["default", "bearer", "x-api-key", "api-key", "x-goog-api-key", "xi-api-key"];
var providers = [
  ...new Map(
    capabilities.map((c) => {
      const provider = Object.keys(c.secrets ?? {})[0];
      return [
        provider,
        { provider, label: providerLabels[provider] ?? provider, baseUrl: String(c.config?.BASE_URL?.default ?? "") }
      ];
    })
  ).values()
];
var aad = (c) => JSON.stringify([c.id, c.provider, c.baseUrl, c.auth]);
function authHeaders(c, secret) {
  const field2 = c.auth === "default" ? { GEMINI_API_KEY: "x-goog-api-key", ELEVENLABS_API_KEY: "xi-api-key" }[c.provider] ?? "bearer" : c.auth;
  return field2 === "bearer" ? { Authorization: "Bearer " + secret } : { [field2]: secret };
}
function modelName(def) {
  const request = def.execution?.submit;
  const body = request?.body;
  const model = body?.model ?? body?.model_name ?? body?.model_id ?? request?.url?.match(/\/models\/([^:]+):generateContent/)?.[1];
  return typeof model === "string" && !model.includes("{{") ? model : def.id;
}
function modelFor(c, def) {
  const standard = modelName(def);
  return c.mappingEnabled && c.mappings?.find((m) => m.model === standard)?.id || standard;
}
function checkMappings(raw, provider) {
  if (!Array.isArray(raw)) throw new UserError("\u6620\u5C04\u683C\u5F0F\u4E0D\u6B63\u786E");
  const models = new Set(capabilities.filter((d) => Object.keys(d.secrets ?? {})[0] === provider).map(modelName));
  const rows = [];
  for (const item of raw) {
    const model = String(item?.model ?? "");
    const id = String(item?.id ?? "").trim();
    if (!model || !id) throw new UserError("\u6BCF\u6761\u6620\u5C04\u90FD\u8981\u9009\u5185\u7F6E\u6A21\u578B\u5E76\u586B\u5199\u4F9B\u5E94\u5546\u6A21\u578B ID");
    if (!models.has(model)) throw new UserError("\u8FD9\u4E2A\u534F\u8BAE\u6CA1\u6709\u5185\u7F6E\u6A21\u578B " + model.slice(0, 80));
    if (id.length > 200 || /[\s\p{Cc}?#%\\]/u.test(id) || id.split("/").some((part) => part === "" || part === "." || part === ".."))
      throw new UserError("\u4F9B\u5E94\u5546\u6A21\u578B ID \u683C\u5F0F\u4E0D\u6B63\u786E");
    if (rows.some((r) => r.model === model)) throw new UserError("\u5185\u7F6E\u6A21\u578B " + model + " \u53EA\u80FD\u6620\u5C04\u4E00\u6B21");
    if (rows.some((r) => r.id === id)) throw new UserError("\u4F9B\u5E94\u5546\u6A21\u578B ID " + id + " \u53EA\u80FD\u4F7F\u7528\u4E00\u6B21");
    rows.push({ model, id });
  }
  return rows;
}
var effective = (c) => JSON.stringify(c.mappingEnabled ? [...c.mappings ?? []].sort((a, b) => a.model.localeCompare(b.model)) : []);
function createConnections(store, vault, send2) {
  const all = () => store.read("connections") ?? [];
  const save = (rows) => store.save("connections", rows);
  const get = (id) => {
    const found = all().find((c) => c.id === id);
    if (!found) throw new UserError("\u8FDE\u63A5\u5DF2\u88AB\u79FB\u9664");
    return found;
  };
  const patch = (id, change) => save(all().map((c) => c.id === id ? { ...c, ...change } : c));
  const secret = (c) => vault.open(c.sealed, aad(c));
  const hintOf = (key) => key.length > 8 ? key.slice(-4) : "";
  function checkUrl(raw) {
    let url;
    try {
      url = new URL(String(raw ?? "").trim());
    } catch {
      throw new UserError("\u63A5\u53E3\u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E");
    }
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash)
      throw new UserError("\u8BF7\u4F7F\u7528\u4E0D\u542B\u8D26\u53F7\u3001\u5BC6\u94A5\u6216\u67E5\u8BE2\u53C2\u6570\u7684 HTTPS \u5730\u5740");
    return url.href.replace(/\/+$/, "");
  }
  function checkKey(raw) {
    const key = String(raw ?? "").trim();
    if (!key) throw new UserError("\u8BF7\u586B\u5199 API Key");
    if (key.length > 4096 || /[\r\n]/.test(key)) throw new UserError("API Key \u683C\u5F0F\u4E0D\u6B63\u786E");
    return key;
  }
  function checkName(raw, except) {
    const name = String(raw ?? "").trim();
    if (!name || name.length > 40) throw new UserError("\u8FDE\u63A5\u540D\u79F0\u9700\u4E3A 1\u201340 \u4E2A\u5B57");
    if (all().some((c) => c.id !== except && c.name === name)) throw new UserError("\u5DF2\u6709\u540C\u540D\u8FDE\u63A5");
    return name;
  }
  function checkAuth(auth) {
    if (!authModes.includes(auth)) throw new UserError("\u4E0D\u652F\u6301\u7684\u8BA4\u8BC1\u65B9\u5F0F");
    return auth;
  }
  function add(p) {
    const provider = providers.find((x) => x.provider === p.provider);
    if (!provider) throw new UserError("\u8BF7\u9009\u62E9\u63A5\u53E3\u534F\u8BAE");
    const key = checkKey(p.apiKey);
    const row = {
      id: randomUUID(),
      name: checkName(String(p.name ?? "").trim() || provider.label),
      provider: provider.provider,
      baseUrl: checkUrl(p.baseUrl || provider.baseUrl),
      auth: checkAuth(p.auth || "default"),
      disabled: [],
      unavailable: [],
      listed: [],
      verified: [],
      hint: hintOf(key),
      mappingEnabled: p.mappingEnabled === true,
      mappings: checkMappings(p.mappings ?? [], provider.provider)
    };
    save([...all(), { ...row, sealed: vault.seal(key, aad(row)) }]);
    return row.id;
  }
  function update(p) {
    const c = get(p.id);
    const next = { ...c };
    if (p.name !== void 0) next.name = checkName(p.name, c.id);
    if (p.auth) next.auth = checkAuth(p.auth);
    if (p.baseUrl) next.baseUrl = checkUrl(p.baseUrl);
    if ((next.baseUrl !== c.baseUrl || next.auth !== c.auth) && !p.apiKey)
      throw new UserError("\u4FEE\u6539\u5730\u5740\u6216\u8BA4\u8BC1\u65B9\u5F0F\u65F6\u8BF7\u91CD\u65B0\u586B\u5199 API Key");
    if (p.apiKey) {
      const key = checkKey(p.apiKey);
      next.sealed = vault.seal(key, aad(next));
      next.hint = hintOf(key);
    }
    if (p.mappingEnabled !== void 0) next.mappingEnabled = p.mappingEnabled === true;
    if (p.mappings !== void 0) next.mappings = checkMappings(p.mappings, c.provider);
    if (p.apiKey || effective(next) !== effective(c))
      Object.assign(next, { unavailable: [], listed: [], verified: [], checkedAt: void 0 });
    save(all().map((x) => x.id === c.id ? next : x));
  }
  async function verify(id) {
    const c = get(id);
    const headers = authHeaders(c, secret(c));
    const path2 = c.provider === "ELEVENLABS_API_KEY" ? "/v1/models" : "/models";
    let response;
    try {
      response = await send2(c.baseUrl + path2, { headers, redirect: "error", signal: AbortSignal.timeout(1e4) });
    } catch {
      throw new UserError("\u8FDE\u63A5\u4E0D\u4E0A\u8BE5\u5730\u5740\uFF0C\u8BF7\u6838\u5BF9\u63A5\u53E3\u5730\u5740\u548C\u670D\u52A1\u5668\u7F51\u7EDC");
    }
    if (response.status === 401 || response.status === 403)
      throw new UserError("\u5BC6\u94A5\u88AB\u62D2\u7EDD\uFF08HTTP " + response.status + "\uFF09");
    if (!response.ok) throw new UserError("\u6A21\u578B\u67E5\u8BE2\u8FD4\u56DE HTTP " + response.status + "\uFF0C\u90E8\u5206\u4F9B\u5E94\u5546\u6CA1\u6709\u8FD9\u4E2A\u63A5\u53E3");
    const data = await response.json().catch(() => null);
    const rows = data?.models ?? data?.data ?? data;
    if (!Array.isArray(rows)) throw new UserError("\u8BE5\u5730\u5740\u6CA1\u6709\u8FD4\u56DE\u6A21\u578B\u76EE\u5F55\uFF0C\u8BF7\u6838\u5BF9\u63A5\u53E3\u8DEF\u5F84");
    const names = new Set(
      rows.flatMap((r) => {
        const name = String(r?.id ?? r?.model_id ?? r?.name ?? r);
        return [name, name.replace(/^models\//, "")];
      })
    );
    const listed = capabilities.filter((d) => Object.keys(d.secrets ?? {})[0] === c.provider && names.has(modelFor(c, d))).map((d) => d.id);
    patch(c.id, { checkedAt: Date.now(), listed, unavailable: [] });
    return { listed: listed.length };
  }
  return {
    all,
    get,
    add,
    update,
    verify,
    secret,
    patch,
    remove: (id) => save(all().filter((c) => c.id !== id))
  };
}

// src/catalog.ts
var kindOf = (id) => id.split(".")[0];
var catalog = capabilities.map((def) => ({
  id: def.id,
  kind: kindOf(def.id),
  label: label(def.id),
  model: modelName(def),
  provider: Object.keys(def.secrets ?? {})[0],
  addresses: listAddresses(def),
  description: String(def.description).slice(0, 160)
}));
var usable = (c, capability) => !c.disabled.includes(capability) && !c.unavailable.includes(capability);
function mentions(text, value2) {
  if (!value2) return false;
  const literal = value2.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(?:^|[^a-z0-9._/-])" + literal + "(?![a-z0-9_-]|\\.[a-z0-9])", "i").test(text);
}
function candidates(prompt, files, rows, defaults) {
  if (!rows.length) throw new UserError("\u8FD8\u6CA1\u6709\u4F9B\u5E94\u5546\u8FDE\u63A5\uFF0C\u8BF7\u7BA1\u7406\u5458\u5148\u5728 AstrBot \u63D2\u4EF6\u9875\u9762\u7684\u300C\u5DE5\u4F5C\u53F0\u300D\u91CC\u6DFB\u52A0");
  const named = rows.filter(
    (c) => [c.name + "\u8FDE\u63A5", c.name + " \u8FDE\u63A5", "\u8FDE\u63A5 " + c.name, "\u8FDE\u63A5\u300C" + c.name + "\u300D", "\u7528" + c.name, "\u7528 " + c.name].some(
      (v) => mentions(prompt, v)
    )
  );
  const only = named.length === 1 ? named[0] : void 0;
  const exact = catalog.filter((d) => mentions(prompt, d.id) || mentions(prompt, d.label));
  const owners = /* @__PURE__ */ new Map();
  for (const c of exact.length ? [] : only ? [only] : rows) {
    if (!c.mappingEnabled) continue;
    for (const { model, id } of c.mappings ?? []) {
      if (!mentions(prompt, id)) continue;
      for (const d of catalog) {
        if (d.provider !== c.provider || d.model !== model) continue;
        owners.set(d.id, (owners.get(d.id) ?? /* @__PURE__ */ new Set()).add(c.id));
      }
    }
  }
  const byModel = exact.length ? exact : owners.size ? catalog.filter((d) => owners.has(d.id)) : catalog.filter((d) => mentions(prompt, d.model) || mentions(prompt, d.model.split("/").at(-1)));
  const wanted = byModel.length ? new Set(byModel.map((d) => d.id)) : void 0;
  const hasImage = files.some((f) => f.mime.startsWith("image/"));
  const selected = /* @__PURE__ */ new Map();
  const preferred = [];
  const defs = [];
  for (const def of capabilities) {
    if (wanted && !wanted.has(def.id)) continue;
    if (!hasImage && def.id.endsWith("-i2v")) continue;
    if (hasImage && (def.id.startsWith("audio.") || def.id.endsWith("-t2v"))) continue;
    const provider = Object.keys(def.secrets ?? {})[0];
    const allowed = rows.filter(
      (c) => c.provider === provider && (!only || c.id === only.id) && (owners.get(def.id)?.has(c.id) ?? true) && usable(c, def.id)
    );
    if (!allowed.length) continue;
    const chosen = defaults[kindOf(def.id)];
    const star = chosen?.capability === def.id ? allowed.find((c) => c.id === chosen.connectionId) : void 0;
    if (star) preferred.push(def.id);
    selected.set(def.id, star ?? allowed[0]);
    defs.push(def);
  }
  if (!defs.length)
    throw new UserError(
      wanted || only ? "\u70B9\u540D\u7684\u8FDE\u63A5\u6216\u6A21\u578B\u5F53\u524D\u4E0D\u53EF\u7528\uFF0C\u8BF7\u68C0\u67E5\u5DE5\u4F5C\u53F0\u91CC\u7684\u8FDE\u63A5\u548C\u80FD\u529B\u5F00\u5173" : hasImage ? "\u73B0\u6709\u8FDE\u63A5\u91CC\u6CA1\u6709\u652F\u6301\u53C2\u8003\u56FE\u7684\u80FD\u529B" : "\u73B0\u6709\u8FDE\u63A5\u91CC\u6CA1\u6709\u53EF\u7528\u7684\u80FD\u529B\uFF0C\u8BF7\u68C0\u67E5\u5DE5\u4F5C\u53F0\u91CC\u7684\u80FD\u529B\u5F00\u5173"
    );
  defs.sort((a, b) => Number(preferred.includes(b.id)) - Number(preferred.includes(a.id)));
  const routeHints = preferred.length ? "\u7528\u6237\u8BBE\u7F6E\u7684\u9ED8\u8BA4\u80FD\u529B\uFF1A" + preferred.join("\u3001") + "\u3002\u5148\u6EE1\u8DB3\u7528\u6237\u660E\u786E\u6307\u5B9A\u7684\u6A21\u578B\u3001\u4EFB\u52A1\u7C7B\u578B\u3001\u53C2\u8003\u7D20\u6750\u548C\u53C2\u6570\u8981\u6C42\uFF1B\u4EC5\u5728\u540C\u7C7B\u4E14\u9002\u7528\u65F6\u4F18\u5148\u9ED8\u8BA4\u80FD\u529B\u3002\u660E\u786E\u6307\u5B9A\u4F46\u4E0D\u53EF\u7528\u65F6\u8FD4\u56DE\u9700\u8981\u8865\u5145\u4FE1\u606F\uFF0C\u4E0D\u5F97\u81EA\u884C\u66FF\u6362\u3002" : void 0;
  return { defs, selected, routeHints };
}

// src/store.ts
import { DatabaseSync } from "node:sqlite";
var TaskStore = class {
  db;
  constructor(file) {
    this.db = new DatabaseSync(file);
    this.db.exec(`CREATE TABLE IF NOT EXISTS tasks(
      id TEXT PRIMARY KEY,cap TEXT,scenario TEXT,request TEXT,status TEXT,created INTEGER,finished INTEGER,data TEXT,
      UNIQUE(cap,scenario,request));
      CREATE TABLE IF NOT EXISTS settings(id TEXT PRIMARY KEY,data TEXT)`);
  }
  save(id, value2) {
    this.db.prepare("INSERT OR REPLACE INTO settings VALUES(?,?)").run(id, JSON.stringify(value2));
  }
  read(id) {
    const row = this.db.prepare("SELECT data FROM settings WHERE id=?").get(id);
    return row ? JSON.parse(String(row.data)) : void 0;
  }
  insert(t) {
    if (t.clientRequestId !== void 0 && this.findByClientRequestId(t.capabilityId, t.clientRequestId, t.scenario))
      throw new ClientRequestConflictError(t.capabilityId, t.clientRequestId, t.scenario);
    this.db.prepare("INSERT INTO tasks VALUES(?,?,?,?,?,?,?,?)").run(
      t.id,
      t.capabilityId,
      t.scenario ?? "",
      t.clientRequestId ?? null,
      t.status,
      t.createdAt,
      t.finishedAt ?? null,
      JSON.stringify(t)
    );
  }
  one(where, ...params) {
    const row = this.db.prepare("SELECT data FROM tasks WHERE " + where).get(...params);
    return row && JSON.parse(String(row.data));
  }
  get(id) {
    return this.one("id=?", id);
  }
  findByClientRequestId(cap, key, scenario = "") {
    return this.one("cap=? AND scenario=? AND request=?", cap, scenario, key);
  }
  update(id, patch, opts) {
    const t = this.get(id);
    if (!t || opts?.onlyIfStatusIn?.length && !opts.onlyIfStatusIn.includes(t.status) || opts?.onlyIfSubmitting !== void 0 && t.submitting !== opts.onlyIfSubmitting || opts?.onlyIfNextPollAtLte !== void 0 && t.nextPollAt !== void 0 && t.nextPollAt > opts.onlyIfNextPollAtLte)
      return;
    const next = { ...t, ...patch };
    const data = JSON.stringify(next);
    this.db.prepare("UPDATE tasks SET data=?,status=?,finished=? WHERE id=?").run(data, next.status, next.finishedAt ?? null, id);
    return JSON.parse(data);
  }
  listByStatuses(statuses) {
    if (!statuses.length) return [];
    return this.db.prepare("SELECT data FROM tasks WHERE status IN (" + statuses.map(() => "?").join(",") + ") ORDER BY created,id").all(...statuses).map((r) => JSON.parse(String(r.data)));
  }
  list(f = {}) {
    const items = [];
    const limit = Math.max(1, Math.min(f.limit ?? 50, 500));
    const [time, id] = f.cursor?.split("|") ?? [];
    if (f.cursor && (!id || !Number.isFinite(Number(time)))) throw Error("Invalid cursor");
    for (const row of this.db.prepare("SELECT data FROM tasks WHERE created < ? OR (created=? AND id<?) ORDER BY created DESC,id DESC").iterate(Number(time ?? Number.MAX_SAFE_INTEGER), Number(time ?? Number.MAX_SAFE_INTEGER), id ?? "")) {
      const t = JSON.parse(String(row.data));
      if (f.status && !(Array.isArray(f.status) ? f.status : [f.status]).includes(t.status)) continue;
      if (f.capabilityId && f.capabilityId !== t.capabilityId) continue;
      if (Object.entries(f.scope ?? {}).some(([k, v]) => t.scope?.[k] !== v)) continue;
      if (items.length === limit) {
        const last = items[limit - 1];
        return { items, nextCursor: last.createdAt + "|" + last.id };
      }
      items.push(t);
    }
    return { items };
  }
  deleteFinishedBefore(ts) {
    return Number(this.db.prepare("DELETE FROM tasks WHERE finished<? AND status!='unknown'").run(ts).changes);
  }
  close() {
    this.db.close();
  }
};

// src/vault.ts
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
function createVault2(dir) {
  const file = join(dir, "master.key");
  if (!existsSync(file)) writeFileSync(file, randomBytes(32), { mode: 384, flag: "wx" });
  const key = readFileSync(file);
  if (key.length !== 32) throw new UserError("\u4E3B\u5BC6\u94A5\u6587\u4EF6\u635F\u574F");
  return {
    seal(secret, aad2) {
      const iv = randomBytes(12);
      const cipher = createCipheriv("aes-256-gcm", key, iv);
      cipher.setAAD(Buffer.from(aad2));
      const body = Buffer.concat([cipher.update(secret), cipher.final()]);
      return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
    },
    open(sealed, aad2) {
      try {
        const bytes = Buffer.from(sealed, "base64");
        const cipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
        cipher.setAAD(Buffer.from(aad2));
        cipher.setAuthTag(bytes.subarray(12, 28));
        return Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString();
      } catch {
        throw new UserError("\u8FDE\u63A5\u5BC6\u94A5\u65E0\u6CD5\u89E3\u5BC6\uFF0C\u8BF7\u5220\u9664\u540E\u91CD\u65B0\u6DFB\u52A0\u8BE5\u8FDE\u63A5");
      }
    }
  };
}

// src/engine.ts
var draftTtl = 30 * 60 * 1e3;
var retention = 30 * 24 * 60 * 60 * 1e3;
var maxReferenceBytes = 40 * 1024 * 1024;
var maxReferences = 8;
var finished = ["succeeded", "failed", "unknown", "delivery"];
function substitute(value2, fn) {
  if (typeof value2 === "string") return fn(value2);
  if (Array.isArray(value2)) return value2.map((x) => substitute(x, fn));
  if (value2 && typeof value2 === "object")
    return Object.fromEntries(Object.entries(value2).map(([k, v]) => [k, substitute(v, fn)]));
  return value2;
}
var detailLabels = {
  size: "\u5C3A\u5BF8",
  imageSize: "\u5C3A\u5BF8",
  resolution: "\u6E05\u6670\u5EA6",
  ratio: "\u753B\u5E45",
  aspectRatio: "\u753B\u5E45",
  aspect_ratio: "\u753B\u5E45",
  duration: "\u65F6\u957F(\u79D2)",
  n: "\u5F20\u6570",
  quality: "\u8D28\u91CF",
  voice_id: "\u97F3\u8272",
  instrumental: "\u7EAF\u97F3\u4E50"
};
function describeParams(params) {
  const found = /* @__PURE__ */ new Map();
  const walk = (value2) => {
    if (!value2 || typeof value2 !== "object") return;
    for (const [key, v] of Object.entries(value2)) {
      if (Object.hasOwn(detailLabels, key) && ["string", "number", "boolean"].includes(typeof v))
        found.set(detailLabels[key], v === true ? "\u662F" : v === false ? "\u5426" : String(v).slice(0, 40));
      else walk(v);
    }
  };
  walk(params);
  return [...found];
}
function findPrompt(params) {
  if (!params || typeof params !== "object") return;
  for (const [key, v] of Object.entries(params)) {
    if ((key === "prompt" || key === "text") && typeof v === "string" && !v.startsWith("$")) return v;
    const nested = findPrompt(v);
    if (nested) return nested;
  }
}
function remapModel(request, c, capability) {
  const def = capabilities.find((d) => d.id === capability);
  if (!def) return request;
  const standard = modelName(def);
  const model = modelFor(c, def);
  if (model === standard) return request;
  const path2 = model.split("/").map(encodeURIComponent).join("/").replaceAll("%3A", ":");
  const url = request.url.replace("/models/" + standard + ":", () => "/models/" + path2 + ":");
  let body = request.body;
  if (body) {
    const parsed = JSON.parse(body);
    for (const key of ["model", "model_name", "model_id"]) if (parsed[key] === standard) parsed[key] = model;
    body = JSON.stringify(parsed);
  }
  return { ...request, url, body };
}
function createEngine(options) {
  const send2 = options.fetch ?? fetch;
  const dir = resolve(options.dataDir);
  const referenceDir = join2(dir, "references");
  const resultDir = join2(dir, "results");
  for (const path2 of [dir, referenceDir, resultDir]) mkdirSync(path2, { recursive: true, mode: 448 });
  const store = new TaskStore(join2(dir, "wanxiang.sqlite"));
  store.db.exec(
    "CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY, created INTEGER, status TEXT, user TEXT, data TEXT)"
  );
  const connections = createConnections(store, createVault2(dir), send2);
  const defaults = () => store.read("defaults") ?? {};
  let engine2;
  function executor() {
    engine2 ??= createExecutor(
      {
        store,
        secrets: (name, ctx) => {
          const c = connections.get(ctx?.scope?.connectionId);
          if (name !== c.provider) throw new UserError("\u8FDE\u63A5\u4E0E\u6A21\u578B\u4E0D\u5339\u914D");
          return connections.secret(c);
        },
        configProvider: (name, ctx) => name === "BASE_URL" ? connections.get(ctx?.scope?.connectionId).baseUrl : void 0,
        fetch: (url, init) => send2(url, { ...init, redirect: "error" }),
        validateUrl: (url, ctx) => {
          const c = connections.get(ctx.scope?.connectionId);
          if (url.origin !== new URL(c.baseUrl).origin) throw new UserError("\u8BF7\u6C42\u5730\u5740\u4E0E\u8FDE\u63A5\u4E0D\u4E00\u81F4");
        },
        transformRequest: (built, ctx) => {
          const c = connections.get(ctx.scope?.connectionId);
          const request = remapModel(built, c, ctx.capabilityId);
          if (c.auth === "default") return request;
          const credential = /^(authorization|x-goog-api-key|xi-api-key|x-api-key|api-key)$/i;
          const token = Object.entries(request.headers).find(([k]) => credential.test(k))?.[1]?.replace(/^Bearer /i, "");
          if (!token) throw new UserError("\u8BE5\u80FD\u529B\u4E0D\u652F\u6301\u66F4\u6362\u8BA4\u8BC1\u65B9\u5F0F");
          const headers = Object.fromEntries(Object.entries(request.headers).filter(([k]) => !credential.test(k)));
          return { ...request, headers: { ...headers, ...authHeaders(c, token) } };
        },
        logger: () => {
        }
      },
      [...capabilities]
    ).catch((error) => {
      engine2 = void 0;
      throw error;
    });
    return engine2;
  }
  const parse = (row) => row ? JSON.parse(String(row.data)) : void 0;
  const lookup2 = (id) => parse(store.db.prepare("SELECT data FROM jobs WHERE id=?").get(id));
  const rows = (where = "", ...args) => store.db.prepare("SELECT data FROM jobs " + where + " ORDER BY created DESC, rowid DESC").all(...args).map((row) => parse(row));
  function record(job) {
    job.updated = Date.now();
    store.db.prepare(
      "INSERT INTO jobs VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,status=excluded.status"
    ).run(job.id, job.created, job.status, job.userId, JSON.stringify(job));
    return job;
  }
  function newId() {
    const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
    let id = "";
    do
      id = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join("");
    while (lookup2(id));
    return id;
  }
  function inside(path2, root) {
    return resolve(path2).startsWith(root + sep);
  }
  function dropReferences(files) {
    for (const file of files) if (inside(file.path, referenceDir)) rmSync(file.path, { force: true });
  }
  function close(job, status, reason) {
    job.status = status;
    job.reason = reason;
    dropReferences(job.references);
    job.references = [];
    job.params = {};
    return record(job);
  }
  function sweep() {
    const now = Date.now();
    for (const job of rows("WHERE status='waiting' AND created<=?", now - draftTtl))
      close(job, "expired", "\u8D85\u8FC7 30 \u5206\u949F\u672A\u786E\u8BA4");
    for (const job of rows("WHERE created<=?", now - retention))
      if (!["running", "submitting", "unknown"].includes(job.status)) remove(job.id);
    for (const name of readdirSync(referenceDir)) {
      const path2 = join2(referenceDir, name);
      if (now - statSync(path2).mtimeMs > 24 * 60 * 60 * 1e3) rmSync(path2, { force: true });
    }
  }
  function remove(id) {
    const job = lookup2(id);
    if (!job) return;
    if (job.status === "running" || job.status === "submitting") throw new UserError("\u4EFB\u52A1\u8FD8\u5728\u8FDB\u884C\u4E2D\uFF0C\u4E0D\u80FD\u5220\u9664");
    dropReferences(job.references);
    if (/^[A-Z0-9]{6}$/.test(job.id)) rmSync(join2(resultDir, job.id), { recursive: true, force: true });
    store.db.prepare("DELETE FROM jobs WHERE id=?").run(job.id);
  }
  function view(job) {
    const { params, references, baseUrl, version, model, ...rest } = job;
    return { ...rest, referenceCount: references.length };
  }
  function owned(p) {
    const job = lookup2(String(p.id ?? "").toUpperCase());
    if (!job || !p.admin && job.userId !== p.userId) throw new UserError("\u6CA1\u6709\u627E\u5230\u8FD9\u4E2A\u4EFB\u52A1\u7F16\u53F7");
    return job;
  }
  function waitingJob(p) {
    sweep();
    if (p.id) {
      const job = owned(p);
      if (job.umo !== p.umo) throw new UserError("\u8BF7\u5728\u53D1\u8D77\u4EFB\u52A1\u7684\u4F1A\u8BDD\u91CC\u64CD\u4F5C");
      if (job.status !== "waiting") throw new UserError("\u4EFB\u52A1 " + job.id + " \u4E0D\u5728\u5F85\u786E\u8BA4\u72B6\u6001");
      return job;
    }
    const list2 = rows("WHERE status='waiting' AND user=?", String(p.userId)).filter((j) => j.umo === p.umo);
    if (!list2.length) throw new UserError("\u5F53\u524D\u6CA1\u6709\u5F85\u786E\u8BA4\u7684\u4EFB\u52A1");
    if (list2.length > 1) throw new UserError("\u6709\u591A\u4E2A\u5F85\u786E\u8BA4\u4EFB\u52A1\uFF0C\u8BF7\u5E26\u4E0A\u7F16\u53F7\uFF1A" + list2.map((j) => j.id).join("\u3001"));
    return list2[0];
  }
  function loadAssets(files) {
    if (files.length > maxReferences) throw new UserError("\u53C2\u8003\u7D20\u6750\u6700\u591A " + maxReferences + " \u4E2A");
    let bytes = 0;
    const counts = {};
    return files.map((file) => {
      const kind = file.mime.split("/")[0];
      const prefix = { image: "IMG", audio: "AUD", video: "VID" }[kind];
      if (!prefix || !inside(file.path, referenceDir)) throw new UserError("\u4E0D\u652F\u6301\u7684\u53C2\u8003\u7D20\u6750");
      bytes += statSync(file.path).size;
      if (bytes > maxReferenceBytes) throw new UserError("\u53C2\u8003\u7D20\u6750\u5408\u8BA1\u8D85\u8FC7 40 MB");
      counts[kind] = (counts[kind] ?? 0) + 1;
      return {
        ref: "$" + prefix + "_" + counts[kind],
        kind,
        mimeType: file.mime,
        url: "data:" + file.mime + ";base64," + readFileSync2(file.path).toString("base64")
      };
    });
  }
  const expand = (params, assets) => substitute(params, (s) => {
    const a = assets.find((x) => s === x.ref || s === x.ref + ":base64");
    return a ? s.endsWith(":base64") ? a.url.split(",")[1] : a.url : s;
  });
  async function plan(p) {
    const files = p.files ?? [];
    try {
      sweep();
      const prompt = String(p.prompt ?? "").trim();
      if (!prompt) throw new UserError("\u8BF7\u63CF\u8FF0\u60F3\u8981\u751F\u6210\u7684\u5185\u5BB9");
      if (prompt.length > 8e3) throw new UserError("\u63CF\u8FF0\u8D85\u8FC7 8000 \u5B57");
      const { defs, selected, routeHints } = candidates(prompt, files, connections.all(), defaults());
      const assets = loadAssets(files);
      let llmFailure;
      const llm2 = createLlmClient("AstrBot", async ({ prompt: prompt2 }) => {
        try {
          return await options.llm(prompt2, p.providerId);
        } catch (error) {
          llmFailure = publicMessage(error);
          throw error;
        }
      });
      const router = createRouter({ executor: await executor(), capabilities: defs, llm: llm2 });
      const result = await router.plan({ intent: prompt, assets, routeHints, allowFallback: false });
      if (result.status === "need_input") throw new UserError("\u8FD8\u7F3A\u5C11\u4FE1\u606F\uFF1A" + result.summary);
      if (result.status !== "ready")
        throw new UserError(llmFailure ? "\u89C4\u5212\u6A21\u578B\u8C03\u7528\u5931\u8D25\uFF1A" + llmFailure : "\u6CA1\u80FD\u4E3A\u8FD9\u4E2A\u9700\u6C42\u914D\u597D\u53C2\u6570\uFF0C\u8BF7\u6362\u4E2A\u8BF4\u6CD5\u6216\u6307\u5B9A\u6A21\u578B");
      const input = substitute(result.input, (s) => {
        for (const a of assets) {
          if (s === a.url) return a.ref;
          if (s === a.url.split(",")[1]) return a.ref + ":base64";
        }
        return s;
      });
      const { id, scenario } = parseAddress2(result.address);
      const def = defs.find((x) => x.id === id);
      const connection = selected.get(id);
      if (!def || !connection) throw new UserError("\u6CA1\u6709\u53EF\u7528\u7684\u80FD\u529B\uFF0C\u8BF7\u68C0\u67E5\u5DE5\u4F5C\u53F0");
      const { callBackUrl, ...rest } = input;
      if (callBackUrl !== void 0 && !prompt.includes(String(callBackUrl)))
        throw new UserError("Suno \u9700\u8981\u56DE\u8C03\u5730\u5740\uFF0C\u8BF7\u5728\u63CF\u8FF0\u91CC\u5199\u660E\u4E00\u4E2A https \u56DE\u8C03\u5730\u5740");
      const compact = JSON.stringify(rest);
      if (/"\$(IMG|VID|AUD)_\d+(:base64)?"/.test(JSON.stringify(expand(rest, assets))))
        throw new UserError("\u53C2\u6570\u5F15\u7528\u4E86\u4E0D\u5B58\u5728\u7684\u7D20\u6750");
      if (compact.length > 24e3) throw new UserError("\u751F\u6210\u53C2\u6570\u8FC7\u957F\uFF0C\u8BF7\u7F29\u77ED\u63CF\u8FF0");
      if (/data:|https?:\/\/|file:\/\//i.test(compact)) throw new UserError("\u8BF7\u76F4\u63A5\u53D1\u9001\u7D20\u6750\uFF0C\u4E0D\u8981\u5728\u63CF\u8FF0\u91CC\u653E\u94FE\u63A5");
      for (const a of assets)
        if (!compact.includes(a.ref + '"') && !compact.includes(a.ref + ':base64"'))
          throw new UserError("\u9009\u4E2D\u7684\u6A21\u578B\u7528\u4E0D\u4E0A\u53C2\u8003\u7D20\u6750\uFF0C\u8BF7\u6362\u4E00\u4E2A\u8BF4\u6CD5\u6216\u6307\u5B9A\u652F\u6301\u53C2\u8003\u56FE\u7684\u6A21\u578B");
      const checked = validateScenarioInput(def, scenario, expand(input, assets));
      if (!checked.ok) throw new UserError("\u53C2\u6570\u6CA1\u6709\u901A\u8FC7\u6A21\u578B\u6821\u9A8C\uFF1A" + checked.issues.join(" ").slice(0, 200));
      const now = Date.now();
      for (const old of rows("WHERE status='waiting' AND user=?", p.userId))
        if (old.umo === p.umo) close(old, "cancelled", "\u5DF2\u88AB\u65B0\u7684\u786E\u8BA4\u5355\u53D6\u4EE3");
      const job = record({
        id: newId(),
        status: "waiting",
        created: now,
        updated: now,
        umo: p.umo,
        userId: p.userId,
        userName: String(p.userName ?? "").slice(0, 40),
        prompt,
        address: result.address,
        capability: id,
        label: label(id),
        kind: kindOf(id),
        connectionId: connection.id,
        connection: connection.name,
        baseUrl: connection.baseUrl,
        version: String(def.version),
        model: modelFor(connection, def),
        params: input,
        summary: String(result.summary ?? "").slice(0, 200),
        details: describeParams(input),
        sentPrompt: findPrompt(input)?.slice(0, 1e3),
        references: files,
        files: []
      });
      return view(job);
    } catch (error) {
      dropReferences(files);
      throw error;
    }
  }
  async function confirm(p) {
    const job = waitingJob(p);
    const claimed = store.db.prepare("UPDATE jobs SET status='submitting' WHERE id=? AND status='waiting'").run(job.id);
    if (!claimed.changes) throw new UserError("\u4EFB\u52A1 " + job.id + " \u5DF2\u7ECF\u5728\u5904\u7406");
    job.status = "submitting";
    record(job);
    const fail = (reason) => view(close(job, "failed", reason));
    let ex;
    let params;
    try {
      const c = connections.get(job.connectionId);
      const def = capabilities.find((d) => d.id === job.capability);
      if (!def || String(def.version) !== job.version || c.baseUrl !== job.baseUrl || c.disabled.includes(job.capability) || (job.model ?? modelName(def)) !== modelFor(c, def))
        return fail("\u8FDE\u63A5\u6216\u80FD\u529B\u8BBE\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u53D1\u8D77");
      connections.secret(c);
      params = expand(job.params, loadAssets(job.references));
      if (!validateScenarioInput(def, parseAddress2(job.address).scenario, params).ok)
        return fail("\u53C2\u6570\u6CA1\u6709\u901A\u8FC7\u6A21\u578B\u6821\u9A8C\uFF0C\u8BF7\u91CD\u65B0\u53D1\u8D77");
      ex = await executor();
    } catch (error) {
      return fail(publicMessage(error));
    }
    try {
      const { taskId } = await ex.submit(job.address, params, {
        clientRequestId: job.id,
        scope: { connectionId: job.connectionId }
      });
      job.taskId = taskId;
    } catch (error) {
      const saved = store.findByClientRequestId(job.capability, job.id, parseAddress2(job.address).scenario);
      if (!saved) return fail("\u6CA1\u6709\u63D0\u4EA4\u6210\u529F\uFF1A" + publicMessage(error));
      job.taskId = saved.id;
    }
    job.status = "running";
    job.params = {};
    dropReferences(job.references);
    job.references = [];
    return view(record(job));
  }
  function recover() {
    for (const job of rows("WHERE status='submitting'")) {
      const saved = store.findByClientRequestId(job.capability, job.id, parseAddress2(job.address).scenario);
      if (saved) {
        job.taskId = saved.id;
        job.status = "running";
        record(job);
      } else close(job, "failed", "\u63D0\u4EA4\u4E2D\u65AD\uFF0C\u6CA1\u6709\u53D1\u51FA\u751F\u6210\u8BF7\u6C42");
    }
  }
  function explain(job, task) {
    const code = task.error?.code ?? "";
    const message = String(task.error?.message ?? "").replace(/(?:https?:\/\/|data:|Bearer\s+|sk-)\S+/gi, "[\u5DF2\u9690\u85CF]").replace(/[A-Za-z0-9_-]{40,}/g, "[\u5DF2\u9690\u85CF]").replace(/\s+/g, " ").slice(0, 200);
    const missing = /\b(MODEL_NOT_FOUND|MODEL_DISABLED|MODEL_RETIRED|PERMISSION_DENIED)\b/i.test(message);
    if (code === "AUTH" || missing) {
      const c = connections.all().find((x) => x.id === job.connectionId);
      if (c && !c.unavailable.includes(job.capability))
        connections.patch(c.id, { unavailable: [...c.unavailable, job.capability] });
    }
    if (code === "AUTH") return "\u5BC6\u94A5\u65E0\u6548\u6216\u65E0\u6743\u9650\uFF0C\u8BF7\u68C0\u67E5\u4F9B\u5E94\u5546\u8FDE\u63A5";
    return [code, message].filter(Boolean).join(" \xB7 ") || "\u751F\u6210\u5931\u8D25";
  }
  async function deliver(job, task) {
    const items = outputs(task.result);
    try {
      if (!items.length) throw new UserError("\u4F9B\u5E94\u5546\u6CA1\u6709\u8FD4\u56DE\u53EF\u4E0B\u8F7D\u7684\u7D20\u6750");
      const root = join2(resultDir, job.id);
      mkdirSync(root, { recursive: true, mode: 448 });
      for (let index2 = job.files.length; index2 < items.length; index2++) {
        job.files.push(await saveSource(items[index2], join2(root, String(index2 + 1)), send2));
        record(job);
      }
      job.status = "succeeded";
      delete job.reason;
      record(job);
      store.update(task.id, { input: {}, result: {}, debug: void 0 }, { onlyIfStatusIn: ["succeeded"] });
      const c = connections.all().find((x) => x.id === job.connectionId);
      if (c && !c.verified.includes(job.capability))
        connections.patch(c.id, { verified: [...c.verified, job.capability] });
    } catch (error) {
      job.status = "delivery";
      job.reason = "\u5DF2\u751F\u6210\uFF0C\u4F46\u7ED3\u679C\u6CA1\u4FDD\u5B58\u4E0B\u6765\uFF1A" + publicMessage(error);
      record(job);
    }
  }
  const delivering = /* @__PURE__ */ new Set();
  async function advance(job) {
    if (delivering.has(job.id)) return;
    delivering.add(job.id);
    try {
      const task = job.taskId ? await (await executor()).get(job.taskId) : void 0;
      if (!task) close(job, "unknown", "\u6267\u884C\u8BB0\u5F55\u4E22\u5931\uFF0C\u8BF7\u5230\u4F9B\u5E94\u5546\u540E\u53F0\u6838\u5BF9\uFF0C\u4E0D\u8981\u76F4\u63A5\u91CD\u8BD5");
      else if (task.status === "succeeded") await deliver(job, task);
      else if (task.error?.code === "OUTCOME_UNKNOWN" || task.status === "unknown")
        close(job, "unknown", "\u6CA1\u6709\u62FF\u5230\u786E\u5B9A\u7684\u56DE\u6267\uFF0C\u8BF7\u5230\u4F9B\u5E94\u5546\u540E\u53F0\u6838\u5BF9\uFF0C\u907F\u514D\u91CD\u590D\u6263\u8D39");
      else if (task.status === "failed") close(job, "failed", explain(job, task));
      else if (task.status === "cancelled") close(job, "cancelled", "\u5DF2\u53D6\u6D88");
    } finally {
      delivering.delete(job.id);
    }
  }
  async function sync() {
    sweep();
    await Promise.all(rows("WHERE status='running'").map(advance));
    return {
      running: rows("WHERE status='running' OR status='submitting'").length,
      ready: rows("WHERE status IN ('succeeded','failed','unknown','delivery')").filter((j) => !j.notified && !delivering.has(j.id)).map(view)
    };
  }
  const methods = {
    state: () => {
      sweep();
      return {
        providers,
        authModes,
        defaults: defaults(),
        capabilities: catalog,
        connections: connections.all().map(({ sealed, ...c }) => c),
        jobs: rows().slice(0, 100).map(view)
      };
    },
    "connection.add": (p) => ({ id: connections.add(p) }),
    "connection.update": (p) => connections.update(p),
    "connection.verify": (p) => connections.verify(p.id),
    "connection.remove": (p) => {
      connections.get(p.id);
      if (rows("WHERE status IN ('running','submitting')").some((j) => j.connectionId === p.id))
        throw new UserError("\u8FD9\u4E2A\u8FDE\u63A5\u8FD8\u6709\u8FDB\u884C\u4E2D\u7684\u4EFB\u52A1");
      connections.remove(p.id);
      store.save("defaults", Object.fromEntries(Object.entries(defaults()).filter(([, v]) => v.connectionId !== p.id)));
    },
    "capability.toggle": (p) => {
      const c = connections.get(p.connectionId);
      if (!catalog.some((d) => d.id === p.capability && d.provider === c.provider))
        throw new UserError("\u8FD9\u4E2A\u8FDE\u63A5\u6CA1\u6709\u8BE5\u80FD\u529B");
      const rest = c.disabled.filter((id) => id !== p.capability);
      connections.patch(c.id, {
        disabled: p.enabled ? rest : [...rest, p.capability],
        unavailable: p.enabled ? c.unavailable.filter((id) => id !== p.capability) : c.unavailable
      });
    },
    "default.set": (p) => {
      const c = connections.get(p.connectionId);
      const cap = catalog.find((d) => d.id === p.capability && d.provider === c.provider);
      if (!cap) throw new UserError("\u8FD9\u4E2A\u8FDE\u63A5\u6CA1\u6709\u8BE5\u80FD\u529B");
      const next = { ...defaults() };
      if (p.selected) next[cap.kind] = { connectionId: c.id, capability: cap.id };
      else delete next[cap.kind];
      store.save("defaults", next);
    },
    "job.plan": plan,
    "job.confirm": confirm,
    "job.cancel": (p) => view(close(waitingJob(p), "cancelled", "\u5DF2\u53D6\u6D88")),
    "job.get": (p) => view(owned(p)),
    "job.list": (p) => {
      sweep();
      return rows("WHERE user=?", String(p.userId)).slice(0, Math.min(Number(p.limit) || 5, 20)).map(view);
    },
    "job.sync": sync,
    "job.notified": (p) => {
      const job = lookup2(p.id);
      if (job && finished.includes(job.status)) record({ ...job, notified: true });
    },
    "job.retry": async (p) => {
      const job = owned(p);
      if (job.status !== "delivery") throw new UserError("\u53EA\u6709\u7ED3\u679C\u6CA1\u4FDD\u5B58\u6210\u529F\u7684\u4EFB\u52A1\u53EF\u4EE5\u91CD\u65B0\u4E0B\u8F7D");
      job.status = "running";
      job.notified = false;
      record(job);
      await advance(job);
      return view(lookup2(job.id));
    },
    "job.delete": (p) => remove(String(p.id))
  };
  recover();
  return {
    call: async (method, params) => {
      if (!Object.hasOwn(methods, method)) throw new UserError("\u672A\u77E5\u64CD\u4F5C");
      return await methods[method](params ?? {}) ?? true;
    },
    /** 启动执行器，让上次未结束的任务继续跟进。 */
    start: async () => void await executor(),
    close: async () => {
      (await engine2)?.stop();
      store.close();
    }
  };
}

// src/main.ts
var write = (value2) => process.stdout.write(JSON.stringify(value2) + "\n");
console.log = console.info = console.debug = console.error;
var pending = /* @__PURE__ */ new Map();
var sequence = 0;
var llm = (prompt, providerId) => new Promise((resolve2, reject) => {
  const id = ++sequence;
  const timer = setTimeout(() => {
    pending.delete(id);
    reject(new UserError("\u89C4\u5212\u6A21\u578B\u8D85\u65F6"));
  }, 12e4);
  pending.set(id, {
    resolve: (text) => (clearTimeout(timer), resolve2(text)),
    reject: (error) => (clearTimeout(timer), reject(error))
  });
  write({ llm: id, prompt, providerId });
});
var dataDir = process.env.WANXIANG_DATA_DIR;
if (!dataDir) throw new Error("WANXIANG_DATA_DIR is required");
var engine = createEngine({ dataDir, llm });
var lines = createInterface({ input: process.stdin, crlfDelay: Number.POSITIVE_INFINITY });
lines.on("line", (line) => {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return;
  }
  if (message.llm !== void 0) {
    const waiter = pending.get(message.llm);
    pending.delete(message.llm);
    if (message.error) waiter?.reject(new UserError(String(message.error).slice(0, 200)));
    else waiter?.resolve(String(message.text ?? ""));
    return;
  }
  void engine.call(message.method, message.params).then(
    (result) => write({ id: message.id, result }),
    (error) => {
      if (!(error instanceof UserError)) console.error("[wanxiang]", message.method, error?.name);
      write({ id: message.id, error: publicMessage(error) });
    }
  );
});
lines.on("close", () => {
  void engine.close().finally(() => process.exit(0));
});
engine.start().then(
  () => write({ ready: true, node: process.version }),
  (error) => {
    write({ ready: false, error: publicMessage(error) });
    process.exit(1);
  }
);
