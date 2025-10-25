#!/usr/bin/env python3
"""
调试脚本 - 对比 Python 版本的 API 请求
用于查找 Rust 版本的问题
"""
import asyncio
import json
from urllib.parse import urlencode, quote
import httpx
from src.encrypt.aBogus import ABogus

# 测试 URL 和 Cookie
TEST_URL = "https://v.douyin.com/5uFstewHEKc/"
TEST_COOKIE = "enter_pc_once=1; UIFID_TEMP=ccaf4ddfc567c2ea7983832ca74975440c9b4528762c7e101401412a981d7e99ed729af2aa473f0517f61b4ceb4cfad9e7d0e5684e1bc4453ed45fe308b8009ad85b73cf1b7cdfd76e9b1affe92c1f2b919a4abb968fbb122bb3e788bbab79d6f930036e43f8612b90fbe326512f0889; hevc_supported=true; dy_swidth=1470; dy_sheight=956; s_v_web_id=verify_mgnkzrrc_2sBmiq17_5EzN_4ofU_84uM_FkmWMiMMc9Od; fpk1=U2FsdGVkX1+5X47qrPjRHLy0al/K/x3jqqH+I6giRh8NDhuNcQxx4Cm0G8/vXTWrRCXPtbJ2IC40kRbCTOb6Cw==; fpk2=3268fe57febc0d1640e7d7359e3c065d; passport_csrf_token=49a040bc2253f8aa5f51a2062dca40dc; passport_csrf_token_default=49a040bc2253f8aa5f51a2062dca40dc; bd_ticket_guard_client_web_domain=2; UIFID=ccaf4ddfc567c2ea7983832ca74975440c9b4528762c7e101401412a981d7e99ed729af2aa473f0517f61b4ceb4cfad9e7d0e5684e1bc4453ed45fe308b8009a9d18fdc2b347e7adb4c38d7b3705131bdbf6f61bf71861e7632a4a3f758d61b8ecf03219548087eb2ff777baef845abbcf335a7f95527cf6e6437806d8f06aa34af2f506caa8ccdbe19b44c8aa0e99693dec830f588fa8877fc86aac0d44add672a032aaa1235b23c97694e8bc8967e09f73fe85077b519f6c027de968947d93; is_dash_user=1; xgplayer_user_id=804072567280; vdg_s=1; download_guide=%223%2F20251012%2F1%22; xgplayer_device_id=40952732736; __live_version__=%221.1.4.1284%22; live_use_vvc=%22false%22; h265ErrorNum=-1; passport_assist_user=CjyQ9Hax22dg1TIUsS8vmF1pKbY7GXkJsyfWKXo7W_V_pfIQ97lUgUynQYD1q3PszIEFX452Yhc4xVdv0icaSgo8AAAAAAAAAAAAAE-Y-ldfOea-aNRlpDX1CRn9okI_MedCmAMc4o4Oirv8ERNbbrN8e7ihaXZOFbUnSs3lEJ7x_g0Yia_WVCABIgEDvftGnA%3D%3D; n_mh=kYx7Hh4kAeanlaia9H9wz7VLkwow6aZ0Y_XPRKg5_x4; sid_guard=cd800f06f67b64198fa31ed3572af24a%7C1760529576%7C5184000%7CSun%2C+14-Dec-2025+11%3A59%3A36+GMT; uid_tt=cd75bab7b551384257b6106d923736b8; uid_tt_ss=cd75bab7b551384257b6106d923736b8; sid_tt=cd800f06f67b64198fa31ed3572af24a; sessionid=cd800f06f67b64198fa31ed3572af24a; sessionid_ss=cd800f06f67b64198fa31ed3572af24a; is_staff_user=false; sid_ucp_v1=1.0.0-KDlmNjJlODYwOTVkOGU2ZDBmNDMwYTY2NTdmMTY3OWU5NTE4MGNlODgKHwi48O6l9wEQqJm-xwYY7zEgDDCLvM7MBTgHQPQHSAQaAmhsIiBjZDgwMGYwNmY2N2I2NDE5OGZhMzFlZDM1NzJhZjI0YQ; ssid_ucp_v1=1.0.0-KDlmNjJlODYwOTVkOGU2ZDBmNDMwYTY2NTdmMTY3OWU5NTE4MGNlODgKHwi48O6l9wEQqJm-xwYY7zEgDDCLvM7MBTgHQPQHSAQaAmhsIiBjZDgwMGYwNmY2N2I2NDE5OGZhMzFlZDM1NzJhZjI0YQ; _bd_ticket_crypt_cookie=c4bd89a4db6843e9b2a70898541d948c; __security_mc_1_s_sdk_sign_data_key_web_protect=487377a4-499b-b6b6; __security_mc_1_s_sdk_cert_key=43a3d35f-4e53-9025; __security_mc_1_s_sdk_crypt_sdk=5be67cf0-46eb-89ee; __security_server_data_status=1; login_time=1760529576458; live_can_add_dy_2_desktop=%221%22; volume_info=%7B%22isUserMute%22%3Afalse%2C%22isMute%22%3Afalse%2C%22volume%22%3A0.5%7D; SearchResultListTypeChangedManually=%221%22; SEARCH_RESULT_LIST_TYPE=%22multi%22; SelfTabRedDotControl=%5B%7B%22id%22%3A%227504473642944694311%22%2C%22u%22%3A6%2C%22c%22%3A0%7D%2C%7B%22id%22%3A%227101727116881823757%22%2C%22u%22%3A13%2C%22c%22%3A0%7D%5D; playRecommendGuideTagCount=6; totalRecommendGuideTagCount=6; session_tlb_tag=sttt%7C7%7CzYAPBvZ7ZBmPox7TVyrySv_________BRC6tKWDq1Me1MgIXDPlV-7A5PlDWc5OrjVQqBaMRN_8%3D; strategyABtestKey=%221761104656.286%22; ttwid=1%7CBoVvCAZxKNAYaieBOoB0D8t_PGIcARNs8AExHmd1ACE%7C1761104657%7C84a3af742d4989ca91f8c1161a3dc0d928d9865c84da2054604c178dd2b4782d; publish_badge_show_info=%221%2C0%2C0%2C1761109024102%22; live_local_quality=origin; my_rd=2; FOLLOW_NUMBER_YELLOW_POINT_INFO=%22MS4wLjABAAAA0Nkn50essqmwFotM3ruwyd8mC4t2KMuiLubNEVKpWw4%2F1761148800000%2F0%2F1761110221018%2F0%22; xg_device_score=7.850851634449659; device_web_cpu_core=8; device_web_memory_size=8; __ac_nonce=068f869a4005021b5da1b; __ac_signature=_02B4Z6wo00f01GiQtFwAAIDCWwVCHE6qcpxosLDAAHLj16; stream_player_status_params=%22%7B%5C%22is_auto_play%5C%22%3A0%2C%5C%22is_full_screen%5C%22%3A0%2C%5C%22is_full_webscreen%5C%22%3A0%2C%5C%22is_mute%5C%22%3A0%2C%5C%22is_speed%5C%22%3A1%2C%5C%22is_visible%5C%22%3A1%7D%22; IsDouyinActive=true; sdk_source_info=7e276470716a68645a606960273f276364697660272927676c715a6d6069756077273f276364697660272927666d776a68605a607d71606b766c6a6b5a7666776c7571273f275e58272927666a6b766a69605a696c6061273f27636469766027292762696a6764695a7364776c6467696076273f275e582729277672715a646971273f2763646976602729277f6b5a666475273f2763646976602729276d6a6e5a6b6a716c273f2763646976602729276c6b6f5a7f6367273f27636469766027292771273f2731363631373537343434333234272927676c715a75776a716a666a69273f2763646976602778; bit_env=MPGgQocODGXWshq2rNFjoPVmieMEz0nvXhKbCcXpbuIWzfKvOMtItz647Ip4DyDJJTaVVc3WVOWGA2a6lx3pC3ifXq4i3qxnPGvoJ8eDPopo2uy0T02bTNAL7HIkZP4UVqa3oUopwYpl7qncKJ59tojr8bYYr3j4OsWQV778TMCSZcKS9bQmR-SMNaj7Tlus54aH2fm9ycBVAMb5iYtYAQvBV8eCoH30JP3rChCq8nCZGRFrtMUsh7yz1AORnCZOr1JY-MKNrIQvcScVzDzqvn3ZC3pJ-V8kD_unJMcJwmmA74bhLT5pHfAjsu_cdZfDDjmCet5_RMXRWmRSMRL_MpYnAWeFlxyilW1gCjE-PSto3zzZtZctHcck9VYRq-iAkDDOgI96yAyMtySrzYncn7-ZDFglYxyaJpH6WZ2249lAUyPvhwy6N1vLc1W45KTixQ-aElT2ldy_d7thlaTY6GIUHgJQ0IEiZdQJ-R1Kmn6D6eTUPrj6oFb7uO9KfV6DsFgXsk1t87v5a1_AkHiIgPTd8_6a-6xo8vMMQkmi74g%3D; gulu_source_res=eyJwX2luIjoiYzcwNzI0ZGM2NmUwM2YwNmQxMTM1MzlhM2MxMDhjNmY0NTY3ZGIzZGQyNzU4YWIwZTZhZjc0MzA4NDA4MDMwMCJ9; passport_auth_mix_state=fq53oeu0z811crm3hadttyfoejzpz1w5; douyin.com; stream_recommend_feed_params=%22%7B%5C%22cookie_enabled%5C%22%3Atrue%2C%5C%22screen_width%5C%22%3A1470%2C%5C%22screen_height%5C%22%3A956%2C%5C%22browser_online%5C%22%3Atrue%2C%5C%22cpu_core_num%5C%22%3A8%2C%5C%22device_memory%5C%22%3A8%2C%5C%22downlink%5C%22%3A10%2C%5C%22effective_type%5C%22%3A%5C%224g%5C%22%2C%5C%22round_trip_time%5C%22%3A50%7D%22; FOLLOW_LIVE_POINT_INFO=%22MS4wLjABAAAA0Nkn50essqmwFotM3ruwyd8mC4t2KMuiLubNEVKpWw4%2F1761148800000%2F0%2F1761112170332%2F0%22; bd_ticket_guard_client_data=eyJiZC10aWNrZXQtZ3VhcmQtdmVyc2lvbiI6MiwiYmQtdGlja2V0LWd1YXJkLWl0ZXJhdGlvbi12ZXJzaW9uIjoxLCJiZC10aWNrZXQtZ3VhcmQtcmVlLXB1YmxpYy1rZXkiOiJCRzhtcjlmWmN2WEFpMWYrbDJOV3RPWVJZQmQybTV2OWMyQTNOUEV6aTE2QVNybk9RMEZhNER2Y1ZLcU5ZVFlHYWZWMk9vT2RnbWE4Um5tbGZocGNjaUk9IiwiYmQtdGlja2V0LWd1YXJkLXdlYi12ZXJzaW9uIjoyfQ%3D%3D; home_can_add_dy_2_desktop=%221%22; odin_tt=dde05e0c534b4b2a9c08b5d7446cd9cca6b24a4d5a141135bd4ffce5da4318b7901ea11a3f2c963dc369be131b3275c51c9dbcdb50b0ec5beff0296bbc4218e9; biz_trace_id=1fbf3852; bd_ticket_guard_client_data_v2=eyJyZWVfcHVibGljX2tleSI6IkJHOG1yOWZaY3ZYQWkxZitsMk5XdE9ZUllCZDJtNXY5YzJBM05QRXppMTZBU3JuT1EwRmE0RHZjVktxTllUWUdhZlYyT29EZGdtYThSbm1sZmhwY2NpST0iLCJ0c19zaWduIjoidHMuMi40ZDc2MTdhZDdiNzNiMmZmMjI3ZTFmYTUzMmQyMWUwOGQyNWEzM2RkNjJjZjhhYTJlNTkwZjYyMDViZGI4YTA1YzRmYmU4N2QyMzE5Y2YwNTMxODYyNGNlZGExNDkxMWNhNDA2ZGVkYmViZWRkYjJlMzBmY2U4ZDRmYTAyNTc1ZCIsInJlcV9jb250ZW50Ijoic2VjX3RzIiwicmVxX3NpZ24iOiIzbzBvR0l3RlRNeDR4TDVsUVY3WWl0LzZqb2Z0S254UXhyUE5sOTBJVjd3PSIsInNlY190cyI6IiNqdElId2pwS0hiVmN2ajBTUjdHcStlSjF4VVRCRXZ5OUN6dmZvUVczWFU5d0pHRjExMzZxOFVIMXpoNTQifQ%3D%3D; WallpaperGuide=%7B%22showTime%22%3A1760271211508%2C%22closeTime%22%3A0%2C%22showCount%22%3A1%2C%22cursor1%22%3A38%2C%22cursor2%22%3A12%2C%22hoverTime%22%3A1760626597275%7D"

# 模拟视频ID（需要先从短链接获取）
TEST_VIDEO_ID = "7486767676767676767"  # 这是一个占位符，需要实际解析


async def test_resolve_short_link():
    """测试解析短链接"""
    print("=" * 60)
    print("步骤 1: 解析短链接")
    print("=" * 60)
    
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Cookie": TEST_COOKIE,
        "Referer": "https://www.douyin.com/"
    }
    
    async with httpx.AsyncClient(follow_redirects=True, timeout=10.0) as client:
        try:
            # 访问短链接
            response = await client.get(TEST_URL, headers=headers)
            final_url = str(response.url)
            
            print(f"短链接: {TEST_URL}")
            print(f"最终URL: {final_url}")
            
            # 提取 video ID
            import re
            match = re.search(r'/video/(\d+)', final_url)
            if match:
                video_id = match.group(1)
                print(f"视频ID: {video_id}")
                return video_id
            else:
                print("无法提取视频ID")
                return None
        except Exception as e:
            print(f"解析短链接失败: {e}")
            return None


async def test_api_request(video_id: str):
    """测试 API 请求"""
    print("\n" + "=" * 60)
    print("步骤 2: 构建和发送 API 请求")
    print("=" * 60)
    
    # 基础参数（参考 template.py）
    params = {
        "device_platform": "webapp",
        "aid": "6383",
        "channel": "channel_pc_web",
        "aweme_id": video_id,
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
    
    # 生成 ABogus
    print("\n生成 ABogus 签名...")
    ab = ABogus()
    params_str = urlencode(params, quote_via=quote)
    a_bogus = ab.get_value(params, method="GET")
    params["a_bogus"] = a_bogus
    
    print(f"ABogus: {a_bogus}")
    
    # 构建完整 URL
    api_url = "https://www.douyin.com/aweme/v1/web/aweme/detail/"
    full_url = f"{api_url}?{urlencode(params, quote_via=quote)}"
    
    print(f"\n完整 URL (前200字符):")
    print(full_url[:200] + "...")
    
    # 请求头
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Referer": "https://www.douyin.com/",
        "Cookie": TEST_COOKIE,
    }
    
    print(f"\n请求头:")
    for key, value in headers.items():
        if key == "Cookie":
            print(f"  {key}: {value[:100]}...")
        else:
            print(f"  {key}: {value}")
    
    # 发送请求
    print("\n发送 HTTP GET 请求...")
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            response = await client.get(api_url, params=params, headers=headers)
            
            print(f"\n响应状态: {response.status_code}")
            print(f"响应头: {dict(response.headers)}")
            
            # 尝试解析 JSON
            try:
                data = response.json()
                print(f"\nJSON 响应 (前500字符):")
                json_str = json.dumps(data, indent=2, ensure_ascii=False)
                print(json_str[:500] + ("..." if len(json_str) > 500 else ""))
                
                # 检查是否有 aweme_detail
                if "aweme_detail" in data:
                    detail = data["aweme_detail"]
                    if detail:
                        print(f"\n✅ 成功获取视频详情！")
                        print(f"   视频ID: {detail.get('aweme_id', 'N/A')}")
                        print(f"   描述: {detail.get('desc', 'N/A')[:50]}...")
                        print(f"   作者: {detail.get('author', {}).get('nickname', 'N/A')}")
                    else:
                        print(f"\n❌ aweme_detail 为空")
                else:
                    print(f"\n❌ 响应中没有 aweme_detail 字段")
                    
                return data
            except Exception as e:
                print(f"\n❌ JSON 解析失败: {e}")
                print(f"原始响应: {response.text[:500]}")
                return None
                
        except Exception as e:
            print(f"\n❌ 请求失败: {e}")
            return None


async def main():
    """主函数"""
    print("\n" + "🔍" * 30)
    print("  Python 版本 API 调试 - 抖音下载器")
    print("🔍" * 30 + "\n")
    
    # 步骤 1: 解析短链接
    video_id = await test_resolve_short_link()
    
    if not video_id:
        print("\n❌ 无法获取视频ID，停止测试")
        return
    
    # 步骤 2: 测试 API 请求
    result = await test_api_request(video_id)
    
    if result:
        print("\n" + "=" * 60)
        print("✅ 测试完成！Python 版本可以正常工作")
        print("=" * 60)
        print("\n现在可以对比 Rust 版本的请求差异")
    else:
        print("\n" + "=" * 60)
        print("❌ 测试失败！需要检查 Cookie 或其他参数")
        print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())

