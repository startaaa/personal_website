param(
    [string]$Source = "日志-linux.docx"
)

$ErrorActionPreference = "Stop"
$scriptDirectory = if ($PSScriptRoot) { $PSScriptRoot } else { Join-Path (Get-Location) "scripts" }
$root = Split-Path -Parent $scriptDirectory
$sourcePath = Join-Path $root $Source
$articleDirectory = Join-Path $root "articles"
$imageDirectory = Join-Path $root "images\linux-logs"
$articleDataFile = Join-Path $root "data\articles.json"
$templateFile = Join-Path $articleDirectory "css-notes.html"
$utf8 = New-Object System.Text.UTF8Encoding($false)

if (-not (Test-Path -LiteralPath $sourcePath)) {
    throw "找不到 Linux 日志：$sourcePath"
}

$catalog = @{
    "2026-05-11" = @{
        slug = "linux-log-2026-05-11"; title = "Linux 命令行基础：权限、包管理、压缩与文本处理"
        description = "整理 chmod、dpkg、udhcpc、压缩工具、Shell 配置以及 grep、wc、watch 等常用 Linux 命令。"
        tags = @("Linux", "命令行", "权限", "软件包", "文本处理"); readingTime = 8
    }
    "2026-05-12" = @{
        slug = "linux-log-2026-05-12"; title = "Mosquitto MQTT 实战：安装、C API 与局域网监听"
        description = "从 Mosquitto 安装和命令行测试出发，梳理 C 客户端 API、链接错误以及局域网监听配置。"
        tags = @("Linux", "MQTT", "Mosquitto", "C语言", "网络"); readingTime = 10
    }
    "2026-05-13" = @{
        slug = "linux-log-2026-05-13"; title = "Windows 配置 Mosquitto C 开发环境：VS Code、GCC 与 CMake"
        description = "记录在 Windows 中配置 Mosquitto C 工程时遇到的头文件、链接参数和 CMake 生成器问题。"
        tags = @("Windows", "Mosquitto", "VS Code", "GCC", "CMake"); readingTime = 7
    }
    "2026-05-14" = @{
        slug = "linux-log-2026-05-14"; title = "Windows 命令行编译 Mosquitto 订阅端：跨平台头文件处理"
        description = "记录脱离 IDE 编译 Mosquitto 订阅端并成功通信的过程，以及 unistd.h 在 Windows 中的替代方案。"
        tags = @("Windows", "Mosquitto", "C语言", "跨平台"); readingTime = 3
    }
    "2026-05-15" = @{
        slug = "linux-log-2026-05-15"; title = "CMake 跨平台工程管理：源码、静态库与动态库"
        description = "理解源码、静态库和动态库的区别，以及 Linux 与 Windows 在链接和运行阶段的差异。"
        tags = @("CMake", "C语言", "静态库", "动态库", "跨平台"); readingTime = 4
    }
    "2026-05-18" = @{
        slug = "linux-log-2026-05-18"; title = "设备接入基础：TCP 连接、鉴权、心跳与重连"
        description = "梳理设备连接云平台时的 TCP 建联、身份鉴权、长连接、心跳检测和断线重连机制。"
        tags = @("TCP", "物联网", "鉴权", "心跳", "重连"); readingTime = 3
    }
    "2026-05-19" = @{
        slug = "linux-log-2026-05-19"; title = "应变计工程入门与文档命名规范"
        description = "记录应变计基础认知以及工程文档命名规范的学习重点，为后续阅读设备项目代码做准备。"
        tags = @("应变计", "工程规范", "学习日志"); readingTime = 2
    }
    "2026-05-20" = @{
        slug = "linux-log-2026-05-20"; title = "OpenCV 跨平台编译：静态库、安装与交叉工具链"
        description = "整理 OpenCV 在 x86、MIPS 和 ARM 平台上的源码编译、静态库安装和交叉编译配置。"
        tags = @("OpenCV", "CMake", "交叉编译", "静态库", "Linux"); readingTime = 5
    }
    "2026-05-21" = @{
        slug = "linux-log-2026-05-21"; title = "嵌入式设备文件传输：ftpget 与 ftpput"
        description = "记录通过 MobaXterm FTP 服务在主机与嵌入式设备之间使用 ftpget、ftpput 传输文件的方法。"
        tags = @("FTP", "嵌入式", "ftpget", "ftpput"); readingTime = 2
    }
    "2026-05-29" = @{
        slug = "linux-log-2026-05-29"; title = "排查 T31 的 ftpget 失败：IP、子网与默认网关"
        description = "通过检查 eth0、分配同网段 IP 并添加默认网关，解决 T31 无法从主机获取文件的问题。"
        tags = @("T31", "FTP", "网络排错", "子网", "网关"); readingTime = 4
    }
    "2026-06-10" = @{
        slug = "linux-log-2026-06-10"; title = "TCP 客户端最小流程与设备调试备忘"
        description = "用 socket、connect、send、recv 和 close 串起 TCP 客户端最小流程，并记录设备调试常用操作。"
        tags = @("TCP", "Socket", "嵌入式", "调试"); readingTime = 3
    }
    "2026-06-16" = @{
        slug = "linux-log-2026-06-16"; title = "修复 Ubuntu 虚拟机 IPv4 丢失：激活网卡与 DHCP"
        description = "排查 ens33 网络接口异常，通过 ip link 激活网卡并使用 dhclient 重新获取 IPv4 地址。"
        tags = @("Ubuntu", "IPv4", "DHCP", "ens33", "网络排错"); readingTime = 2
    }
    "2026-06-22" = @{
        slug = "linux-log-2026-06-22"; title = "补齐旧工程的周期图片上传链路"
        description = "梳理旧 ybj 工程已有的图片触发类型，并定位缺失的周期上传链路。"
        tags = @("嵌入式", "图片上传", "工程分析"); readingTime = 2
    }
    "2026-06-25" = @{
        slug = "linux-log-2026-06-25"; title = "图像位移缓慢漂移：ZNCC 整数坐标偏差分析"
        description = "分析候选位置整数化导致的 ZNCC 系统性偏差，以及粗搜索、SVD 拟合和 SAD 策略之间的关系。"
        tags = @("图像处理", "ZNCC", "SVD", "位移测量", "算法排错"); readingTime = 5
    }
    "2026-07-09" = @{
        slug = "linux-log-2026-07-09"; title = "IP、子网掩码与网段计算方法"
        description = "从 IP、子网掩码和网关的定义出发，用 172.17.254.11/21 演示网络地址、可用地址与广播地址计算。"
        tags = @("网络", "IPv4", "子网掩码", "网关", "网段计算"); readingTime = 4
    }
    "2026-07-27" = @{
        slug = "linux-log-2026-07-27"; title = "Ubuntu 22.04 永久配置静态 IPv4：从 nmcli 到 Netplan"
        description = "记录 nmcli 配置未持久化后的排查过程，并使用 Netplan 配置文件永久设置 IPv4、网关和 DNS。"
        tags = @("Ubuntu", "Netplan", "nmcli", "静态IP", "网络配置"); readingTime = 3
    }
}

$supplements = @{
    "2026-05-11" = "命令学习更适合按任务组合：先用 netstat 查看监听端口，再通过 grep 筛选目标行，最后用 wc 统计结果；chmod 的 r、w、x 分别代表读、写、执行，而递归修改目录应使用大写 -R。"
    "2026-05-12" = "找不到 mosquitto.h 属于编译阶段问题，需要开发包和头文件路径；undefined reference 属于链接阶段问题，需要链接 libmosquitto。允许匿名访问只适合可信局域网测试，生产环境还应配置账号、访问控制与 TLS。"
    "2026-05-13" = "VS Code 的 c_cpp_properties.json 主要服务于代码提示，tasks.json 才定义实际编译命令；CMake 可以统一管理源文件、头文件搜索路径和链接库。编辑器不报红并不意味着工程一定能够链接成功。"
    "2026-05-14" = "unistd.h 属于 POSIX 接口，Windows 原生环境通常使用 io.h 或 Win32 API。跨平台项目应使用 _WIN32 等宏进行条件编译，把平台差异集中封装。"
    "2026-05-15" = "源码便于调试和跨平台重编译；静态库部署简单但会增大可执行文件；动态库便于共享和升级，但运行环境必须能找到正确版本。Windows 的 .lib 还可能只是 DLL 的导入库，不能只按扩展名判断。"
    "2026-05-18" = "稳定的设备客户端通常设计为未连接、连接中、鉴权中、在线和重连等待几个状态。TCP 保证可靠字节流，但不保留消息边界，应用层仍需设计长度、消息类型、校验和与序列号。"
    "2026-05-19" = "应变计受力后电阻会产生微小变化，常配合惠斯通电桥、放大与采集电路使用。粘贴方向、温度补偿和标定都会影响精度；统一的项目、模块、版本和日期命名则有助于追溯工程资料。"
    "2026-05-20" = "推荐采用独立 build 目录，并用 CMake toolchain 文件声明目标系统、交叉编译器和依赖库根目录。这样可以避免交叉编译时误链接主机上的 x86 库。"
    "2026-05-21" = "传输前应依次确认设备与主机可达、FTP 服务已启动、防火墙允许端口、目录方向正确且拥有写权限。传统 FTP 明文传输凭据，只适合可信局域网临时调试。"
    "2026-05-29" = "网络排查应按网卡状态、IP 与掩码、路由、服务端口的顺序进行。同网段通信通常不经过默认网关；跨网段访问才必须依赖正确网关和路由。"
    "2026-06-10" = "send 和 recv 的返回值可能小于期望长度，工程代码应循环收发并处理超时、断开和中断。注册包、应变数据和图片也应使用明确的协议头区分。"
    "2026-06-16" = "ip link 与 dhclient 适合临时恢复 DHCP 网络。如果重启后 IPv4 再次丢失，还应检查 Netplan、NetworkManager、虚拟机网络模式与 DHCP 服务。"
    "2026-06-22" = "补充周期链路时，可以沿定时调度、采图、编码、入队、发送和应答逐段检查，同时确认周期任务不会与告警或手动上传争抢缓冲区。"
    "2026-06-25" = "浮点候选坐标不应直接截断为整数，可使用双线性插值或 OpenCV 的 getRectSubPix 提取亚像素图像块。粗搜索定位整数峰值后，再做局部亚像素拟合通常更稳定。"
    "2026-07-09" = "255.255.248.0 等价于 /21，第三段块大小为 8。172.17.254.11 因而属于 172.17.248.0～172.17.255.255，网络地址为 172.17.248.0，广播地址为 172.17.255.255。"
    "2026-07-27" = "远程修改 Netplan 时优先使用 netplan try，它能在未确认时自动回滚；验证通过后再执行 netplan apply。YAML 对缩进敏感，修改前应备份原配置。"
}

function HtmlEncode([string]$value) {
    return [System.Net.WebUtility]::HtmlEncode($value)
}

function Read-ZipText($zip, [string]$name) {
    $entry = $zip.GetEntry($name)
    $reader = New-Object System.IO.StreamReader($entry.Open())
    $value = $reader.ReadToEnd()
    $reader.Dispose()
    return $value
}

function Normalize-Date([string]$value) {
    if ($value -notmatch '^(?:(\d{4})\.)?(\d{1,2})\.(\d{1,2})\s*$') {
        return $null
    }
    $year = if ($Matches[1]) { [int]$Matches[1] } else { 2026 }
    return '{0:D4}-{1:D2}-{2:D2}' -f $year, [int]$Matches[2], [int]$Matches[3]
}

function Test-Command([string]$text) {
    return $text -cmatch '^(sudo |gcc |cmake |Cmake |make$|mingw32-make|mkdir |cd |source |exec |\. ~/|ifconfig |route |ftpget |ftpput |rm |socket\(|connect\(|send\(|recv\(|close\(|mosquitto_[a-z_]+\(|listener 1883|allow_anonymous )'
}

function Convert-EntriesToHtml($entries, $meta, [string]$date) {
    $lines = New-Object System.Collections.Generic.List[string]
    $lines.Add("            <p class=`"post-lead`">$(HtmlEncode $meta.description)</p>")
    $lines.Add("")
    $lines.Add("            <blockquote><p>本文整理自 $date 的原始学习日志。内容经过分段、纠错和结构化，截图保留为当时的操作记录。</p></blockquote>")
    $lines.Add("")
    $commandBuffer = New-Object System.Collections.Generic.List[string]
    $listBuffer = New-Object System.Collections.Generic.List[string]

    function Flush-Commands {
        if ($commandBuffer.Count -gt 0) {
            $code = HtmlEncode ($commandBuffer -join "`n")
            $lines.Add("            <pre><code>$code</code></pre>")
            $lines.Add("")
            $commandBuffer.Clear()
        }
    }

    function Flush-List {
        if ($listBuffer.Count -gt 0) {
            $lines.Add("            <ul>")
            foreach ($item in $listBuffer) { $lines.Add("                <li>$(HtmlEncode $item)</li>") }
            $lines.Add("            </ul>")
            $lines.Add("")
            $listBuffer.Clear()
        }
    }

    foreach ($entry in $entries) {
        $text = $entry.Text.Trim()

        foreach ($image in $entry.Images) {
            Flush-Commands
            Flush-List
            $name = Split-Path $image -Leaf
            $alt = HtmlEncode "$($meta.title) 操作截图"
            $lines.Add("            <figure class=`"log-figure`">")
            $lines.Add("                <img src=`"../images/linux-logs/$name`" alt=`"$alt`" loading=`"lazy`">")
            $lines.Add("                <figcaption>原始学习日志截图</figcaption>")
            $lines.Add("            </figure>")
            $lines.Add("")
        }

        if (-not $text) { continue }

        if (Test-Command $text) {
            Flush-List
            $commandBuffer.Add($text)
            continue
        }

        Flush-Commands

        if ($text -match '^[-•]\s*(.+)$' -or $text -match '^参数：\s*(.+)$') {
            $listBuffer.Add($text)
            continue
        }

        Flush-List

        $isQuestion = $text -match '^(Question|Quesion|Q)[：:]'
        $isHeading = $isQuestion -or
            $text -match '^(安装|压缩/解压缩|实现细节：|原因：|定义|学习核心api|通过c语言编写订阅端和发布端|Cmake在不同系统下的工程管理|先明白库的分类|永久改 IPv4|Mosquitto 安装使用)$'

        if ($isHeading) {
            $heading = $text -replace '^(Question|Quesion|Q)[：:]\s*', ''
            $lines.Add("            <h2>$(HtmlEncode $heading)</h2>")
        } else {
            $lines.Add("            <p>$(HtmlEncode $text)</p>")
        }
        $lines.Add("")
    }

    Flush-Commands
    Flush-List
    if ($supplements.ContainsKey($date)) {
        $lines.Add("            <h2>知识补充与实践建议</h2>")
        $lines.Add("            <p>$(HtmlEncode $supplements[$date])</p>")
        $lines.Add("")
    }
    $lines.Add("            <h2>学习小结</h2>")
    $lines.Add("            <p>$(HtmlEncode $meta.description)</p>")
    return $lines -join "`n"
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($sourcePath)

try {
    [xml]$document = Read-ZipText $zip "word/document.xml"
    [xml]$relationships = Read-ZipText $zip "word/_rels/document.xml.rels"
    $namespace = New-Object System.Xml.XmlNamespaceManager($document.NameTable)
    $namespace.AddNamespace("w", "http://schemas.openxmlformats.org/wordprocessingml/2006/main")
    $namespace.AddNamespace("a", "http://schemas.openxmlformats.org/drawingml/2006/main")

    $relationshipMap = @{}
    foreach ($relationship in $relationships.Relationships.Relationship) {
        $relationshipMap[$relationship.Id] = $relationship.Target
    }

    New-Item -ItemType Directory -Force -Path $imageDirectory | Out-Null
    foreach ($mediaEntry in $zip.Entries | Where-Object { $_.FullName -like "word/media/*" -and $_.Length -gt 0 }) {
        $target = Join-Path $imageDirectory (Split-Path $mediaEntry.FullName -Leaf)
        $inputStream = $mediaEntry.Open()
        $outputStream = [System.IO.File]::Create($target)
        $inputStream.CopyTo($outputStream)
        $outputStream.Dispose()
        $inputStream.Dispose()
    }

    $groups = @{}
    $currentDate = $null
    foreach ($paragraph in $document.SelectNodes("//w:body/w:p", $namespace)) {
        $text = (($paragraph.SelectNodes(".//w:t", $namespace) | ForEach-Object InnerText) -join "").Trim()
        $date = Normalize-Date $text
        if ($date -and $catalog.ContainsKey($date)) {
            $currentDate = $date
            if (-not $groups.ContainsKey($date)) { $groups[$date] = New-Object System.Collections.ArrayList }
            continue
        }
        if (-not $currentDate) { continue }

        $images = @()
        foreach ($blip in $paragraph.SelectNodes(".//a:blip", $namespace)) {
            $relationshipId = $blip.GetAttribute("embed", "http://schemas.openxmlformats.org/officeDocument/2006/relationships")
            if ($relationshipId -and $relationshipMap.ContainsKey($relationshipId)) {
                $images += $relationshipMap[$relationshipId]
            }
        }
        if ($text -or $images.Count -gt 0) {
            [void]$groups[$currentDate].Add([pscustomobject]@{ Text = $text; Images = $images })
        }
    }
} finally {
    $zip.Dispose()
}

$parsedArticles = Get-Content -Raw -Encoding UTF8 $articleDataFile | ConvertFrom-Json
$articles = New-Object System.Collections.Generic.List[object]
$parsedItems = if ($parsedArticles.slug) {
    @($parsedArticles)
} elseif ($parsedArticles.value) {
    @($parsedArticles.value)
} else {
    @($parsedArticles)
}
foreach ($item in $parsedItems) {
    if ($item.slug) { $articles.Add($item) }
}
$newArticles = New-Object System.Collections.Generic.List[object]

foreach ($date in ($catalog.Keys | Sort-Object -Descending)) {
    $meta = $catalog[$date]
    $article = [ordered]@{
        slug = $meta.slug
        title = $meta.title
        description = $meta.description
        category = "linux"
        categoryLabel = "Linux"
        tags = $meta.tags
        publishedDate = $date
        updatedDate = $date
        readingTime = $meta.readingTime
        featured = $false
    }
    $newArticles.Add([pscustomobject]$article)

    $targetFile = Join-Path $articleDirectory "$($meta.slug).html"
    if (-not (Test-Path -LiteralPath $targetFile)) {
        Copy-Item -LiteralPath $templateFile -Destination $targetFile
    }
    $html = [System.IO.File]::ReadAllText($targetFile, $utf8)
    $body = Convert-EntriesToHtml $groups[$date] $meta $date
    $pattern = '(?s)(<!-- ARTICLE_BODY_START -->).*?(<!-- ARTICLE_BODY_END -->)'
    $replacement = "`$1`n$body            `$2"
    $html = [regex]::Replace($html, $pattern, $replacement)
    [System.IO.File]::WriteAllText($targetFile, $html, $utf8)
}

$linuxSlugs = [string[]]@($catalog.GetEnumerator() | ForEach-Object { $_.Value.slug })
$merged = New-Object System.Collections.Generic.List[object]
foreach ($item in $articles) {
    if ($linuxSlugs -notcontains [string]$item.slug) { $merged.Add($item) }
}
foreach ($item in $newArticles) { $merged.Add($item) }
$merged = @($merged.ToArray() | Sort-Object publishedDate -Descending)
$json = $merged | ConvertTo-Json -Depth 8
[System.IO.File]::WriteAllText($articleDataFile, $json + "`n", $utf8)

Write-Output "Linux 日志导入完成：$($newArticles.Count) 篇文章，$((Get-ChildItem $imageDirectory -File).Count) 张截图。"
