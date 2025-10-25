#!/usr/bin/env python3
"""
对比 Python 和 Rust 的 ABogus 签名
"""
from urllib.parse import urlencode, quote
from src.encrypt.aBogus import ABogus

# 测试参数（按字母顺序排列，匹配 URL 编码）
params = {
    "aid": "6383",
    "aweme_id": "7552802504157711659",
    "browser_language": "zh-SG",
    "browser_name": "Chrome",
    "browser_online": "true",
    "browser_platform": "Win32",
    "browser_version": "126.0.0.0",
    "channel": "channel_pc_web",
    "cookie_enabled": "true",
    "cpu_core_num": "16",
    "device_memory": "8",
    "device_platform": "webapp",
    "downlink": "10",
    "effective_type": "4g",
    "engine_name": "Blink",
    "engine_version": "126.0.0.0",
    "msToken": "",
    "os_name": "Windows",
    "os_version": "10",
    "pc_client_type": "1",
    "platform": "PC",
    "round_trip_time": "200",
    "screen_height": "864",
    "screen_width": "1536",
    "update_version_code": "170400",
    "version_code": "190500",
    "version_name": "19.5.0",
}

print("=" * 80)
print("Python 版本 ABogus 测试")
print("=" * 80)

# 生成 query string
params_str = urlencode(params, quote_via=quote)
print(f"\nQuery String (前200字符):")
print(params_str[:200] + "...")

# 生成 ABogus
ab = ABogus()
abogus = ab.get_value(params, method="GET")

print(f"\nABogus 签名:")
print(abogus)

# 完整 URL
full_query = f"{params_str}&a_bogus={abogus}"
full_url = f"https://www.douyin.com/aweme/v1/web/aweme/detail/?{full_query}"

print(f"\n完整 URL (前300字符):")
print(full_url[:300] + "...")

print("\n" + "=" * 80)
print("将这个 query string 复制给 Rust 版本测试")
print("=" * 80)
print(params_str)

