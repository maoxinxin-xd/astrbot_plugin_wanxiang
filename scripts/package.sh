#!/bin/sh
# 生成可直接上传到 AstrBot 的插件包：只含运行需要的文件，不需要在目标机器上 npm install。
set -e
cd "$(dirname "$0")/.."
name=astrbot_plugin_wanxiang
out=${1:-dist}
rm -rf "$out/$name" "$out/$name.zip"
mkdir -p "$out/$name/engine"
cp main.py metadata.yaml _conf_schema.json README.md "$out/$name/"
[ -f logo.png ] && cp logo.png "$out/$name/"
cp -R wanxiang pages .astrbot-plugin "$out/$name/"
cp -R engine/dist "$out/$name/engine/"
find "$out/$name" -name __pycache__ -prune -exec rm -rf {} +
(cd "$out" && zip -qr "$name.zip" "$name")
echo "$out/$name.zip"
