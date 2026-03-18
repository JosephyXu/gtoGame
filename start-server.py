#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
德州扑克GTO策略大师 - 本地服务器
在手机上通过浏览器访问
"""

import http.server
import socketserver
import socket
import os
import webbrowser
from urllib.parse import quote
import sys

# 配置
PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        # 启用CORS，允许手机访问
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_GET(self):
        # 添加安全头
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().do_GET()

def get_local_ip():
    """获取本机IP地址"""
    try:
        # 连接到公共DNS服务器来获取本地IP
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except:
        return "127.0.0.1"

def main():
    print("=" * 50)
    print("  🃏 德州扑克GTO策略大师 v3.0")
    print("  本地服务器启动成功！")
    print("=" * 50)
    print()

    # 获取本机IP
    local_ip = get_local_ip()

    print("📱 手机访问地址（确保手机和电脑在同一WiFi）：")
    print(f"   http://{local_ip}:{PORT}")
    print()
    print("💻 电脑本地访问地址：")
    print(f"   http://localhost:{PORT}")
    print()
    print("📂 服务目录：")
    print(f"   {DIRECTORY}")
    print()
    print("=" * 50)
    print("💡 使用说明：")
    print("   1. 确保手机和电脑连接同一个WiFi")
    print("   2. 在手机浏览器中输入上面的地址")
    print("   3. 享受完整的GTO分析功能！")
    print()
    print("⚠️  注意事项：")
    print("   - 不要关闭此窗口，否则服务器会停止")
    print("   - 按Ctrl+C可以停止服务器")
    print("   - 防火墙可能会阻止访问，如遇问题请关闭防火墙")
    print("=" * 50)
    print()

    # 尝试自动打开浏览器
    try:
        webbrowser.open(f'http://localhost:{PORT}')
        print("✅ 已在电脑浏览器中自动打开页面")
    except:
        print("⚠️  无法自动打开浏览器，请手动访问上面的地址")
    print()

    # 启动服务器
    try:
        with socketserver.TCPServer(("0.0.0.0", PORT), MyHTTPRequestHandler) as httpd:
            print(f"✅ 服务器正在运行，监听端口 {PORT}...")
            print()
            httpd.serve_forever()
    except KeyboardInterrupt:
        print()
        print("⏹️  服务器已停止")
    except OSError as e:
        print(f"❌ 错误：{e}")
        print()
        print("可能的原因：")
        print("1. 端口8000已被占用")
        print("2. 防火墙阻止了连接")
        print("3. 没有管理员权限")
        print()
        input("按回车键退出...")

if __name__ == "__main__":
    main()
