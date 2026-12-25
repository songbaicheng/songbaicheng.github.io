---
title: 蓝牙电话跨平台，怎么找到正在通话的那副“耳机”？
date: 2026-12-25
description: 从 oFono 的通话对象、Windows 的线路和音频端点，到 macOS 的 CoreAudio，排查设备迟到、重名和通话复用。
category: 工作任务
tag:
  - AI 电话
  - 蓝牙
  - 跨平台
---

我给[电脑代接手机电话](./ai-phone.md)做适配，有一项检查越做越别扭。拨号前先看看有没有录音和播放设备，免得电话打通了两边干瞪眼。结果在一套 Linux 环境里，这个检查要是真严格执行，一辈子也打不出第一通电话。

手机作为免提网关（AG），电脑作为免提端（HF），控制可以常连。到了要说话时，双方才建立 SCO 或 eSCO 同步音频连接。系统音频服务恰好也在这个时候才把输入输出端点交出来。程序在等设备出现，设备在等程序拨号。

## 把拨号许可和开口许可分开

我把准备过程分了两次。第一次答复操作人“可不可以发起这通电话”，第二次答复语音程序“能不能把这句开场白放出去”。拿下面这个例子就能测出两次检查的差别。甲是选中的手机，乙是之前配对过的另一部，两部甚至可以同名。

| 观察到的现场 | 我允许的动作 |
| --- | --- |
| 甲空闲，网关在，暂时没有音频端点 | 可以拨号，开场白留在本地 |
| 甲在振铃，已经出现一对端点 | 绑定候选设备，继续等甲接听 |
| 甲接通，只有甲的输入、乙的输出 | 继续等。把两者拼起来会把声音送错地方 |
| 甲接通，甲的一对端点都在且持续工作 | 开放这一通的对话 |
| 同一对端点还在，甲的通话已换 | 停掉旧会话，重新认领通话 |

这张表可以直接拿来做假的设备枚举结果。把第二、三行倒过来再测一回，能找出依赖事件顺序的判断。把甲乙的设备名改成完全相同，再把列表顺序对调一次，能找出偷偷靠名字和下标兜底的代码。

## Linux 上，同一部手机得认三遍

第一遍在 **BlueZ**。拿到用户选中的已配对设备，找到它对应的 oFono modem。第二遍在 **oFono**。空闲时通过 `HandsfreeAudioManager.GetCards` 检查这部手机的免提音频能力，再看音频服务中对应卡的网关配置。这里能查到的是卡，跟已经有供应用读写的流还有一段距离。

控制这边，应用通过系统 D-Bus 调 [VoiceCallManager](https://git.kernel.org/pub/scm/network/ofono/ofono.git/tree/doc/voicecallmanager-api.txt) 的 `Dial`，获得通话对象路径。来电则在已有的 [VoiceCall](https://git.kernel.org/pub/scm/network/ofono/ofono.git/tree/doc/voicecall-api.txt) 上调 `Answer`，挂断用这个对象的 `Hangup`。我还得记住它属于哪个 modem、是哪次建立的活动通话。挂了又拨，系统有可能复用对象路径。

第三遍到了 **PipeWire 和 WirePlumber**。在我适配的环境里，应用通过 PulseAudio 兼容接口看输入输出。要确认免提后端是不是由预期的组件接管，可以先对照 [WirePlumber 蓝牙配置](https://pipewire.pages.freedesktop.org/wireplumber/daemon/configuration/bluetooth.html)。两个组件都想接手，或者双方都以为对方在管，表现都可能是蓝牙已经连好，等不到声音。

下面三条只读命令可以在自己的测试机上各跑两遍，一遍空闲，一遍通话中。只在本机比对，输出可能含设备标识。

```sh
pactl --format=json list cards
pactl --format=json list sources
pactl --format=json list sinks
```

先对卡和当前 profile，再找同属这部手机的 source 和 sink。排除名字以 `.monitor` 结束的播放监听源。最终选到唯一的一对，我才给这一通的音频进程指定 `PULSE_SOURCE`、`PULSE_SINK`，由 PortAudio 走 pulse。每次启动都切系统默认设备会影响别的应用，准备环境时反复重启声音服务也会把正在用的声音切断。我后来让已经符合要求的配置原样保留。

## Windows 上，线路能拨号，端点还在路上

在支持相应能力的路径上，我用 [PhoneLineTransportDevice](https://learn.microsoft.com/en-us/uwp/api/windows.applicationmodel.calls.phonelinetransportdevice) 找手机传输设备，注册、连接，再从系统电话存储取线路。确认线路能拨号，才会走 [PhoneLine.Dial](https://learn.microsoft.com/en-us/uwp/api/windows.applicationmodel.calls.phoneline.dial)。`PhoneCallManager.CallStateChanged` 提醒应用重查状态。这是全局提醒，如果机器上还有另一条线路，不能凭它决定挂哪一通。

这里说的是其中一条公开 API 路径。不同系统版本、应用身份和可用权限会影响查询和控制能力，项目里也做过版本兼容。能列出手机、能拨、能定位到具体通话并控制它，三项要分开探测。

声音走另一套接口。举个会让我选错设备的操作，先枚举音频列表，拔掉一个无关设备，再让手机接听，最后拿刚才存下来的第几个设备去打开。这回不仅旧下标可能变了，新来的免提端点可能压根没出现在上一次枚举里。

我先找与目标手机相关联的即插即用设备容器和免提网关，再比对系统音频端点 ID。使用 WASAPI 共享模式时，要让 PortAudio 实际打开的两个端点和刚核实的那一对相符。旧流关干净以后可以重新枚举，重新枚举以后身份得重验。另一条旧的 WDM-KS 路径涉及滤波器和引脚，只认同一次初始化里能对上的记录，不能把旧表的下标套到新表上。微软的[经典蓝牙音频说明](https://learn.microsoft.com/en-us/windows-hardware/drivers/bluetooth/bluetooth-classic-audio)也值得读，尤其要先认清电脑扮演的蓝牙角色。

两种情况我都碰到过。某些组合能完成双向通话，另一些组合即使打开了端点，开头几批回调过后也会停住。[停流怎么定位](./ai-phone.md)里写了我怎么用采集和播放两个计数器分辨。换一个音频接口能否解决某台机器的故障，还得回那台机器验。

## macOS 我能验到哪儿

这边的实现先看当前免提连接实例有没有打开 SCO，再找 CoreAudio 硬件抽象层（HAL）里对应这部手机的双向设备，实际开流时复核设备标识。PortAudio 显示名只做提示。要测串线，最简单的反例是连接实例已经换了一次，新旧设备显示名一模一样。

我把 Intel 和 Apple Silicon 两套运行文件装进同一份包，做过架构选择、安装路径、服务启停、端口释放和没有蓝牙时的错误提示检查。隔离环境里能确认的安装启停和代码里的设备校验，到这里就写到这里。两种架构的真实手机拨号、双方互听、挂断后再呼入，仍需各自的实机记录。

做这种跨平台功能，我会把验收结果记成一句完整的话。哪套系统、用哪部自有测试手机、接了哪种音频后端，走完了哪几步。要是只留个“蓝牙已连接”，下一次换机器，光猜它当时到底连到了哪儿，就得重新跑一遍。
