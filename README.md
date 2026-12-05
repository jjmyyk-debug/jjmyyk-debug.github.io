# 工作计划表 iOS 工程

这是可由 Xcode 构建的 Capacitor iOS 源码工程。版本 1.0.0，部署目标 iOS 15.0。网页界面和导出依赖随 App 一起打包，打开和编辑计划时无需连接网站。语音听写使用 iOS 的语音识别服务，是否可离线识别由设备、语言与系统服务决定。

## 在 Mac 上构建

1. 安装 Xcode 26 或更新版本和 Node.js 22 或更新版本。在工程根目录执行 `npm ci`、`npm run sync:ios` 和 `npm run open:ios`。
2. 在 Xcode 的 App target 中打开 Signing & Capabilities，选择自己的 Apple Developer Team。默认 Bundle ID 是 `io.github.jjmyykdebug.workplan`。如需调整，请同时修改 `capacitor.config.json` 与 Xcode 的 Bundle Identifier，并在 App Store Connect 使用同一个标识。
3. 在 iPhone 或模拟器验证添加、编辑、完成、折叠及导出。使用真机测试麦克风和语音识别权限，确认系统分享可保存 Excel、附件与日历文件。
4. 在 App Store Connect 创建应用记录，配置隐私政策链接、隐私问卷、截图、描述和审核信息。在 Xcode 选择通用 iOS 设备，执行 Product → Archive，用 Organizer 验证并上传。先用 TestFlight 试装，再提交 App Store 审核。以 Apple 当前的 SDK、签名和账户要求为准。

工程包含 App 图标、启动资源、麦克风及语音识别的用途说明、文件时间戳 API 隐私清单和原生分享。源代码包未经过 Apple 签名。网页和独立 App 使用各自的本地存储，因此网页已有计划不会自动进入 App。可以继续使用网页数据和 Excel 导出。App 中的「系统日历提醒」通过原生分享导出 .ics 文件，导入日历后由其发送提醒。

提交前请根据实际处理方式填写 App Store 隐私问卷。计划与附件保存在当前设备的 App 存储中。用户选择导出时，文件会交给 iOS 分享面板；用户主动使用听写时，由 iOS 语音识别服务处理音频。应用未接入自建服务器、分析或广告 SDK。

如需更新网页版代码，将对应的 `index.html` 同步至工程根目录后重新执行 `npm run sync:ios`。
