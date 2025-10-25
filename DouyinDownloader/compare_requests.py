#!/usr/bin/env python3
"""
对比 Python 和 Rust 的请求参数
"""
from urllib.parse import urlencode, quote

# Python 版本的参数（成功的）
python_params = {
    "device_platform": "webapp",
    "aid": "6383",
    "channel": "channel_pc_web",
    "aweme_id": "7552802504157711659",
    "update_version_code": "170400",
    "pc_client_type": "1",
    "version_code": "190500",
    "version_name": "19.5.0",
    "cookie_enabled": "true",
    "screen_width": "1536",
    "screen_height": "864",
    "browser_language": "zh-SG",
    "browser_platform": "Win32",
    "browser_name": "Chrome",
    "browser_version": "126.0.0.0",
    "browser_online": "true",
    "engine_name": "Blink",
    "engine_version": "126.0.0.0",
    "os_name": "Windows",
    "os_version": "10",
    "cpu_core_num": "16",
    "device_memory": "8",
    "platform": "PC",
    "downlink": "10",
    "effective_type": "4g",
    "round_trip_time": "200",
    "msToken": "",
}

# Rust 版本的参数（从日志中看到）
rust_url_part = "browser_language=zh-SG&msToken=EvPuk57fUDt72zyAkJKcsb02pc8aIQn1Ylc7OkIk0k%2BdHKp9qWPNyMQecgSjtHZW3L4Q2LP3uTu%2BNaVzP2%2BE2XNA9ExN8lv%2FDm8b97tu5Dn&downlink=10&platform=PC&screen_width=1536&pc_client_type=1&browser_platform=Win32&screen_height=864&eng"

print("=" * 80)
print("Python 版本参数（成功）:")
print("=" * 80)
for key, value in sorted(python_params.items()):
    print(f"  {key:25} = {value}")

print("\n" + "=" * 80)
print("对比分析:")
print("=" * 80)

print("\n从 Rust 日志中可以看到的参数顺序:")
print("  browser_language -> msToken -> downlink -> platform -> ...")
print("\n而 Python 版本的参数顺序是:")
print("  device_platform -> aid -> channel -> aweme_id -> ...")

print("\n⚠️  关键差异：")
print("  1. Rust 生成了随机的 msToken，Python 使用空字符串")
print("  2. 参数顺序可能不同（虽然理论上不应该影响）")
print("  3. URL 编码方式可能不同")

print("\n" + "=" * 80)
print("建议修改:")
print("=" * 80)
print("""
1. 检查 Rust 代码中参数的构建顺序
2. 确保 msToken 为空字符串（而不是随机值）
3. 确保所有参数都包含在请求中
4. 检查 URL 编码是否正确
5. 添加更多的请求头（如 Accept, Accept-Language 等）
""")

