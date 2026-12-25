import { arraySidebar } from "vuepress-theme-hope";

export const workTaskSidebar = arraySidebar([
    { text: '工作实战导读', icon: 'mdi:book-open-page-variant-outline', link: '/work-task/' },
    { text: 'AI 电话是怎么打出去的？', icon: 'mdi:phone-in-talk-outline', link: '/work-task/engineering/ai-phone.md' },
    { text: 'AI 工程实践索引', icon: 'mdi:bookmark-outline', link: '/work-task/engineering/' },
    {
        text: '电话与语音专题',
        icon: 'mdi:microphone-outline',
        collapsible: true,
        children: [
            '/work-task/engineering/phone-platforms.md',
            '/work-task/engineering/turns.md',
            '/work-task/engineering/audio.md',
            '/work-task/engineering/voice.md',
        ]
    },
    {
        text: '图像与视频',
        icon: 'mdi:image-multiple-outline',
        collapsible: true,
        children: [
            '/work-task/engineering/job-queue.md',
            '/work-task/engineering/image-tool.md',
            '/work-task/engineering/video-size.md',
            '/work-task/engineering/progress.md',
        ]
    },
    {
        text: '模型部署与评测',
        icon: 'mdi:memory',
        collapsible: true,
        children: [
            '/work-task/engineering/model-install.md',
            '/work-task/engineering/benchmark.md',
            '/work-task/engineering/context.md',
            '/work-task/engineering/model-memory.md',
            '/work-task/engineering/hardware.md',
        ]
    },
    {
        text: '接口与交付',
        icon: 'mdi:lan',
        collapsible: true,
        children: [
            '/work-task/engineering/model-api.md',
            '/work-task/engineering/request-history.md',
            '/work-task/engineering/usage.md',
            '/work-task/engineering/discovery.md',
            '/work-task/engineering/delivery.md',
        ]
    },
    {
        text: '开发规范',
        icon: 'mdi:account-group-outline',
        collapsible: true,
        children: [
            '/work-task/standard/java.md',
            '/work-task/standard/git.md',
        ]
    },
    {
        text: '开发任务',
        icon: 'mdi:code-tags',
        collapsible: true,
        children: [
            '/work-task/development/ant.md',
            '/work-task/development/scheduled.md',
            '/work-task/development/log-desensitization.md',
            '/work-task/development/reflection.md',
            '/work-task/development/unit-test.md',
            '/work-task/development/web-service.md',
            '/work-task/development/shell.md',
            '/work-task/development/oss.md',
        ]
    },
    {
        text: '设计任务',
        icon: 'mdi:lightbulb-outline',
        collapsible: true,
        children: [
            '/work-task/design/cmds.md',
            '/work-task/design/environment-variable-configuration.md',
        ]
    },
    {
        text: '开发问题',
        icon: 'mdi:help-circle-outline',
        collapsible: true,
        children: [
            '/work-task/problems/spring.md',
            '/work-task/problems/java.md',
        ]
    }
])
