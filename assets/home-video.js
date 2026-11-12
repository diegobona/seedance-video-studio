Object.freeze({
	"/app/video/minimax-h3": "/app/video/seedance-2-5",
	"/app/image/gpt-image-2": "/app/image/gpt-image-2-5",
	"/minimax-h3-ai-video-generator": "/app/video/seedance-2-5",
	"/minimax-h3-ai-video-generator.html": "/app/video/seedance-2-5",
	"/gpt-image-2": "/app/image/gpt-image-2-5",
	"/gpt-image-2.html": "/app/image/gpt-image-2-5"
}), Object.freeze({
	"/minimax-h3-prompts": "/seedance-2-5-prompts",
	"/gpt-image-2-prompts": "/gpt-image-2-5-prompts",
	"/prompts/minimax-h3/videos": "/seedance-2-5-prompts",
	"/prompts/gpt-image-2/images": "/gpt-image-2-5-prompts"
}), Object.freeze(["en", "zh"]);
function e(e = "/") {
	return e === "/zh" || e.startsWith("/zh/") ? "zh" : "en";
}
//#endregion
//#region app/video-resolution-label.mjs
function t(e) {
	return String(e).replace(/\b768p\b/gi, "768P");
}
//#endregion
//#region app/model-display-names.mjs
function n(e) {
	return String(e).replace(/\bMiniMax\s+H3(?:\s+Max\s+Turbo)?\b/gi, "Seedance 2.5").replace(/\bGPT[\s-]*Image\s*2(?![.\d])/gi, "GPT Image 2.5");
}
function r(e) {
	return n(e).replace(/\bH3\b/g, "Seedance 2.5").replace(/\bG2\b(?!\.)/g, "G2.5");
}
//#endregion
//#region app/i18n.mjs
var i = Object.freeze({
	"Generate image · {cost} credits": "生成图片 · {cost} 积分",
	"50 credits": "50 积分",
	"10 credits": "10 积分",
	"Generate video · 50 credits": "生成视频 · 50 积分",
	"Videos start at 40 credits · 768P": "视频生成 40 积分起 · 768P",
	"— credits remaining": "剩余 — 积分",
	"Buy credits · {missing} more needed": "购买积分 · 还差 {missing} 积分",
	"This video needs {cost} credits. Balance: {remaining}. Add {missing} credits to continue.": "本次视频需 {cost} 积分，当前余额 {remaining} 积分，还差 {missing} 积分。",
	"Balance: {bonus} video bonus · {paid} purchased credits": "余额：{bonus} 视频赠送积分 · {paid} 购买积分",
	"Next generation: {bonus} video bonus + {paid} purchased credits.": "本次扣除：{bonus} 视频赠送积分 + {paid} 购买积分。",
	"Your existing video trial is available. 5s per video · 768P.": "已有视频试用额度仍可使用，每条 5 秒 · 768P。",
	"Sign in with Google · 30 bonus credits": "Google 登录 · 赠送 30 积分",
	"New Google users get 30 video bonus credits once. Videos start at 40 credits; purchase credits to generate.": "Google 新用户一次性获赠 30 个视频积分。视频生成 40 积分起，需购买积分后生成。",
	"Try images for free. No sign-up or login required.": "无需注册和登录，即可免费试用生图。",
	"Guests get a one-time free image trial.": "游客可获得一次性免费生图体验。",
	"Sign in with Google to get 30 video bonus credits once. Videos start at 40 credits at 768P. Combine your bonus with purchased credits to generate.": "Google 新用户登录后一次性获赠 30 个视频积分。768P 视频生成 40 积分起，赠送积分可与购买积分合并使用。",
	"Do I need to sign in to generate videos?": "生成视频需要登录吗？",
	"Yes. Video generation requires Google sign-in. Eligible new users receive 30 video bonus credits once; videos start at 40 credits, so purchase credits to generate. Failed generations refund the reserved credits.": "需要。视频生成须先 Google 登录。符合条件的新用户一次性获赠 30 个视频积分；视频生成 40 积分起，需购买积分后生成。生成失败会退还预扣积分。",
	"Security check": "安全验证",
	"Loading security check…": "正在加载安全验证…",
	"You will continue automatically after verification.": "验证通过后将自动继续",
	"Back to creating": "返回创作",
	Cancel: "取消",
	"Please complete the security check to continue.": "请完成安全验证后继续。",
	"Verification is temporarily unavailable. Please try again later.": "安全验证暂时不可用，请稍后重试。",
	"Verification failed. Please try again.": "安全验证未通过，请重试。",
	"Verification could not load. Please try again.": "安全验证加载失败，请重试。",
	"Verification cancelled. Please try again.": "已取消安全验证，请重试。",
	"Verification timed out. Please try again.": "安全验证已超时，请重试。",
	"Your credits are used up. Buy credits to keep creating.": "积分已用完，请购买积分后继续创作。",
	"Purchased credits never expire.": "购买积分永久有效。",
	"Buy credits to keep creating. Purchased credits never expire.": "购买积分后继续创作，购买积分永久有效。",
	"Guests get a one-time free trial.": "游客可获得一次免费体验。",
	"Free trial: 5 seconds per video.": "免费试用每次固定生成 5 秒。",
	"5 seconds": "5 秒",
	"10 seconds": "10 秒",
	"15 seconds": "15 秒",
	"Your free images are used up. Sign up or log in, then buy credits to keep creating.": "免费图片额度已用完。注册或登录后购买积分，继续创作。",
	"Your free video seconds are used up. Sign up or log in, then buy credits to keep creating.": "免费视频额度已用完。注册或登录后购买积分，继续创作。",
	"Sign up or log in, then buy credits to continue": "注册或登录后购买积分，继续创作",
	"Not enough credits. Buy credits to keep creating. Purchased credits never expire.": "积分不足，请购买积分后继续创作。购买积分永久有效。",
	"Not enough free video seconds for this duration. Choose 5 seconds, or log in and buy credits to continue.": "剩余免费秒数不足以生成此时长。请选择 5 秒，或登录并购买积分继续。",
	"Choose fewer images, or log in and buy credits to continue.": "请减少图片数量，或登录并购买积分继续。",
	"Next generation: {paid} purchased credits.": "下次生成扣费：{paid} 购买积分。",
	"Balance: {paid} purchased credits": "当前余额：{paid} 购买积分",
	"The free trial is temporarily unavailable on this network. Log in and buy credits to continue.": "当前网络暂时无法使用免费体验。请登录并购买积分后继续。",
	"Free generation is temporarily limited by a safety budget. This attempt was not charged; your remaining allowance is unchanged.": "免费生成暂时受到安全预算限制。本次未扣除额度，剩余体验额度保持不变。",
	"This network’s daily free allowance is used up. It resets at 00:00 Asia/Shanghai. You can choose to use purchased credits.": "当前网络的每日免费额度已用完，将于北京时间 00:00 重置。你可以主动选择使用购买积分。",
	"Each network shares a daily limit of 10 free credits across guest and registered image/video generation.": "同一网络每天共享 10 积分免费额度，游客和注册用户生成图片、视频均计入。",
	Pricing: "价格",
	"Not enough credits.": "额度不足。",
	"Credits reset daily and do not accumulate.": "积分每日重置，不累积。",
	"Daily credits": "每日积分",
	"Purchased credits": "购买积分",
	"Daily: resets at 00:00 Asia/Shanghai. Purchased: never expires.": "每日积分：北京时间 00:00 重置。购买积分：永久有效。",
	"Buy credits & billing": "购买积分与账单",
	"Loading credit breakdown…": "正在加载积分明细…",
	"Next generation: {daily} daily + {paid} purchased credits.": "下次生成扣费：{daily} 每日积分 + {paid} 购买积分。",
	"Balance: {daily} daily · {paid} purchased": "当前余额：{daily} 每日积分 · {paid} 购买积分",
	"Use purchased credits only for this generation": "本次生成仅使用购买积分",
	"Today’s free generation budget is reached. Wait until reset, or explicitly choose purchased credits.": "今日免费生成预算已达上限。请等待重置，或主动选择使用购买积分。",
	"Buy Credits": "购买积分",
	"Buy {credits} credits · ${price}": "购买 {credits} 积分 · ${price}",
	"{credits} images or {videoExamples}": "{credits} 张图片，或 {videoExamples}",
	"1 credit": "1 积分",
	"Generate image · 10 credits": "生成图片 · 10 积分",
	"Generate again · 10 credits": "再次生成 · 10 积分",
	"GPT Image 2.5 uses 10 credits per image.": "GPT Image 2.5 每张图片消耗 10 积分。",
	"All signed-in accounts get {credits} credits {daily}, shared across images and videos.": "所有登录账户{daily}获得 {credits} 积分，图片与视频共用。",
	"Daily credits reset at 00:00 Asia/Shanghai ({time} local time) and do not accumulate. Purchased credits never expire.": "每日积分在北京时间 00:00（当地时间 {time}）重置，不累积。购买积分永久有效。",
	"10 credits per image": "每张图片 10 积分",
	"The trial costs 10 credits per image. Review the total for your selected image count and sign in to generate.": "每张图片消耗 10 积分。请先查看所选图片数量对应的总积分。",
	"TRIAL · 768P": "试用 · 768P",
	"1–9 images · PNG, JPEG or WebP · max 10 MB each": "1–9 张图 · PNG、JPEG 或 WebP · 每张最大 10 MB",
	"Describe the role of each reference image, then describe the motion and camera movement.": "说明每张参考图的用途，再描述主体动作和镜头运动。",
	"Your homepage draft is ready.": "已接续首页草稿，可继续编辑。",
	"Could not restore the reference image. Please choose it again.": "参考图暂时无法恢复，请重新选择图片。",
	"Choose a supported video aspect ratio.": "请选择支持的视频画幅。",
	"Could not prepare the reference image. Please choose it again.": "参考图处理失败，请重新选择图片。",
	"Generation preview": "生成预览",
	"Your result will appear here": "生成结果将在这里显示",
	"Describe what you want to create, then generate.": "描述你想创作的内容，然后开始生成。",
	"Continue checking": "继续查看进度",
	"Generation failed": "生成失败",
	"Try again": "重试",
	"Previous results on this page": "本页之前的结果",
	"View result": "查看结果",
	"Waiting {time}": "已等待 {time}",
	"{model} is ready · View result": "{model} 已生成 · 查看结果",
	"Submitting your request…": "正在提交生成请求…",
	"Uploading references…": "正在上传参考图片…",
	"Checking generation progress…": "正在查看生成进度…",
	"Queued for generation…": "已排队，等待生成…",
	"Generating your video…": "正在生成视频…",
	"Generating your images…": "正在生成图片…",
	"The video is still processing. Continue checking its progress.": "视频仍在处理中，可继续查看进度。",
	"Sign up": "注册",
	"Try for free. No sign-up or login required.": "无需注册和登录，即可免费试用",
	"Free trial used up": "游客免费体验额度已用完",
	"Free trial": "免费试用中",
	"Daily free credits": "每日免费积分",
	"No registration or login required.": "无需注册和登录",
	"GPT Image 2 and 2.5 share 2 free images.": "GPT Image 2 和 2.5 共用 2 张免费图片额度",
	"Generate {count} images · free": "免费生成 {count} 张图片",
	"Generate 1 image · free": "免费生成 1 张图片",
	"1 free image": "免费 1 张图片",
	"1 image remaining": "剩余 1 张图片",
	"AFTER GENERATION": "生成后预计剩余",
	REMAINING: "实际剩余",
	"{count} free images": "免费 {count} 张图片",
	"{count} images remaining": "剩余 {count} 张图片",
	"— images remaining": "剩余 — 张图片",
	"Your free images are used up. Sign up for 5 free credits every day.": "免费图片额度已用完，注册后每天获得 5 积分。",
	"Image generated · {count} free images remaining.": "图片已生成 · 还剩 {count} 张免费图片额度。",
	"Choose fewer images or sign up to keep creating.": "请选择更少的图片数量，或注册后继续生成。",
	"Each free video is 5 seconds.": "每次免费视频固定 5 秒。",
	"Free accounts get {credits} credits daily, shared across images and videos.": "免费账户每天获得 {credits} 积分，图片和视频共用。",
	"Sign up to keep creating": "注册后继续创作",
	"Generate video · {seconds}s free": "生成视频 · 免费 {seconds} 秒",
	"{seconds} free seconds": "免费 {seconds} 秒",
	"{seconds} seconds remaining": "剩余 {seconds} 秒",
	"— seconds remaining": "剩余 — 秒",
	"Video generated · {seconds} free seconds remaining.": "视频已生成 · 还剩 {seconds} 秒免费额度。",
	"Your free video seconds are used up. Sign up for 5 free credits every day.": "游客免费视频额度已用完，注册后每天获得 5 积分。",
	"Not enough free video seconds for this duration. Choose 5 seconds or sign up to keep creating.": "剩余免费秒数不足，请选择 5 秒或注册后继续创作。",
	"Guest videos support 5 seconds per generation at 768p.": "游客视频每次固定生成 5 秒，固定 768p。",
	"This network has already claimed the guest video trial. Sign up to keep creating.": "当前网络已领取过游客体验额度，请注册后继续创作。",
	"This device or network has already claimed the guest video trial. Sign up to keep creating.": "当前设备或网络已领取过游客视频额度，请注册后继续创作。",
	"This device or network has already claimed the guest image trial. Sign up to keep creating.": "当前设备或网络已领取过游客图片额度，请注册后继续创作。",
	"Guest video generation is temporarily unavailable. Please try again later.": "游客视频生成暂时不可用，请稍后重试。",
	"Create with GPT Image 2.5": "使用 GPT Image 2.5创作",
	"Describe the subject, composition and lighting, or add reference images to guide your edit.": "描述主体、构图和光线，也可以添加参考图来指导编辑。",
	"GPT Image 2.5 uses 5 trial credits per image.": "GPT Image 2.5试用每张消耗 5 积分。",
	"This image model supports up to {count} reference images.": "此图像模型最多支持 {count} 张参考图。",
	"Image model is not supported.": "不支持此图像模型。",
	"Image model does not match the request header.": "图像模型与请求参数不一致，请刷新后重试。",
	"Launching soon. Image generation at $0.01/image.": "即将正式上线，图片生成 0.01 美元/张",
	"Credit usage is shown before generation.": "生成前会显示所需积分。",
	"For image and video generation": "可用于图片和视频生成",
	"Expand menu": "展开菜单",
	"Collapse menu": "收起菜单",
	"Pose Studio": "姿势工作室",
	"AI VIDEO / TEXT-TO-VIDEO": "AI 视频 / 文生视频",
	"AI VIDEO / TEXT TO VIDEO": "AI 视频 / 文生视频",
	"AI VIDEO / REFERENCE TO VIDEO": "AI 视频 / 参考图生视频",
	"AI VIDEO / RELEASE TRACKER": "AI 视频 / 发布动态",
	"AI IMAGE / POSE CONTROL": "AI 图像 / 姿势控制",
	"AI IMAGE / FAST DRAFTS": "AI 图片 / 快速草稿",
	"AI IMAGE / GENERATE & EDIT": "AI 图像 / 生成与编辑",
	"Text-to-video": "文生视频",
	"Text to video": "文生视频",
	"Reference to video": "参考图生视频",
	"Release Updates": "发布动态",
	"Coming Soon": "即将发布",
	"Image generator": "图像生成器",
	"Cinematic story scene": "电影感故事场景",
	"Cinematic product reveal": "电影感产品展示",
	"Reference-led story scene": "参考素材驱动的故事场景",
	"Pose-first character image": "从姿态开始创作角色图片",
	"Fast campaign variants": "快速生成广告方案",
	"Brand-ready layout": "品牌视觉排版",
	"A clear subject, one action, camera movement, lighting, and a clean final shot.": "明确主体、一个动作、镜头运动、光线以及简洁的最终画面。",
	"A slow orbital camera, controlled reflections, native room tone, and a clean final composition.": "缓慢环绕镜头、受控反射、自然环境音以及简洁的最终构图。",
	"Plan character identity, camera movement, pacing, and sound as distinct reference roles.": "分别规划角色身份、镜头运动、节奏和声音所需的参考素材。",
	"Shape the body language and camera angle first, then describe the character, scene, lighting, and visual style.": "先设置身体姿态和镜头角度，再描述角色、场景、光线和视觉风格。",
	"Lock composition and product identity, then vary one background, palette, or crop at a time.": "固定构图与产品特征，每次只更换背景、配色或裁切中的一项。",
	"Specify format, hierarchy, exact copy, safe areas, and the visual elements that must remain unchanged.": "明确画面格式、信息层级、准确文案、安全区域和需要保留的视觉元素。",
	"Generate image · 5 credits": "生成图像 · 5 积分",
	"Generate {count} images · {cost} credits": "生成 {count} 张图片 · {cost} 积分",
	"Generate video · {cost} credits": "生成视频 · {cost} 积分",
	"Generate again · {cost} credits": "再次生成 · {cost} 积分",
	"Pose reference ready · describe the character, clothing, scene, and style.": "姿态参考图已就绪 · 请描述角色、服装、场景和风格。",
	"The 3D editor could not start. Refresh and try again.": "3D 编辑器无法启动，请刷新后重试。",
	"How should this image move? Describe the subject’s motion, camera movement, and what happens next…": "希望这张图片如何动起来？描述主体动作、镜头运动和接下来发生的事…",
	"Describe the subject, action, setting, camera movement, lighting, and final shot…": "描述主体、动作、环境、运镜、光线与最终镜头…",
	"Generation coming soon": "生成功能即将上线",
	"Video generation in progress…": "视频生成中…",
	"Generating…": "生成中…",
	"Reference images": "参考图",
	"Reference files": "参考文件",
	"Optional · enables image-to-image": "可选 · 添加后可使用图生图",
	"Preview only": "仅供预览",
	"Add reference images": "添加参考图",
	"Drop or choose reference media": "拖入或选择参考素材",
	"Optional · up to 16 images": "可选 · 最多 16 张图片",
	"Up to 16 images · 10 MB each · 24 MB total": "最多 16 张图片 · 每张 10 MB · 总计 24 MB",
	"Interface preview only—files are not uploaded": "仅预览界面，文件不会上传",
	"Image {number}": "图片 {number}",
	"Image {number}: {name}": "图片 {number}：{name}",
	"Reference image {number}": "参考图片 {number}",
	"Image {number} · Pose": "图片 {number} · 姿态",
	"Remove Image {number}": "移除图片 {number}",
	"Remove reference image {number}": "移除参考图片 {number}",
	"Generated image result {number}": "生成的图片 {number}",
	"Download image {number} →": "下载图片 {number} →",
	"Open / save image {number} →": "打开 / 保存图片 {number} →",
	"Animate this image ↗": "让这张图片动起来 ↗",
	"Animate this image {number}": "让图片 {number} 动起来",
	"Preparing image…": "正在准备图片…",
	"Saving your reference image for Seedance 2.5…": "正在为 Seedance 2.5 保存参考图片…",
	"GENERATED IMAGES": "生成的图像",
	"Provider image links may expire. Open or download each result when it is ready.": "服务商提供的图像链接可能会失效。结果就绪后，请及时打开或下载。",
	"Generated video": "生成的视频",
	"Open or download generated video →": "打开或下载生成的视频 →",
	"GENERATED VIDEO": "生成的视频",
	"Video result": "视频结果",
	"Video links may expire. Open or download your result when it is ready.": "视频链接可能过期，请及时打开或下载生成结果。",
	"Video queued. Waiting for generation to start…": "视频已进入队列，等待开始生成…",
	"Generating your video…": "正在生成视频…",
	"Video service is busy. Retrying safely…": "视频服务繁忙，正在重试…",
	"Resuming video generation status…": "正在恢复视频生成进度…",
	"Preparing your reference images…": "正在准备参考图片…",
	"Submitting your text-to-video prompt…": "正在提交文生视频提示词…",
	"Uploading reference image {index} of {total}…": "正在上传第 {index} 张参考图片，共 {total} 张…",
	"Video generated · {remaining} credits remaining.": "视频已生成 · 剩余 {remaining} 积分。",
	"Video generated.": "视频已生成。",
	"You need {cost} credits to generate.": "本次生成需要 {cost} 积分。",
	"Today’s free credits are used up. Your daily allowance will refresh at the next reset.": "今天的免费积分已用完，下次刷新时恢复每日额度。",
	"Today’s free credits are used up.": "今天的免费积分已用完。",
	"Today’s free credits are used up. Daily reset: {time} (local time).": "今天的免费积分已用完。每日 {time}（当地时间）刷新。",
	"Daily reset: {time} (local time). Unused credits expire at reset and do not accumulate.": "每日 {time}（当地时间）刷新，未用积分到时失效，不累积。",
	"Current balance: {remaining}.": "当前余额：{remaining} 积分。",
	"{count} image{plural} generated · {remaining} credits remaining.": "已生成 {count} 张图片 · 剩余 {remaining} 积分。",
	"{count} image{plural} generated.": "已生成 {count} 张图片。",
	"{count} / 16 · Optional": "{count} / 16 · 选填",
	"{count} / {limit} · Optional": "{count} / {limit} · 选填",
	"Reference images ready. Use Image 1, Image 2, etc. in your prompt.": "参考图片已就绪，可在提示词中使用 Image 1、Image 2 等编号。",
	"Loading your reference image…": "正在加载参考图片…",
	"Remove an image before adding the transferred reference.": "请先移除一张图片，再添加传入的参考图。",
	"Image ready. Describe the motion and camera movement, then generate when ready.": "图片已就绪，描述主体动作和镜头运动后即可生成。",
	"Could not load the image. Please upload it again.": "无法加载图片，请重新上传。",
	"Prompt structure added.": "已添加提示词结构。",
	"Example prompt loaded. Click again for another.": "已载入示例提示词，再次点击可切换示例。",
	"Seedance 2.5 supports only one reference image. Remove the current image before adding another.": "Seedance 2.5 只能上传一张参考图，请先移除当前图片再添加。",
	"Seedance 2.5 supports up to 9 reference images.": "Seedance 2.5 最多支持 9 张参考图。",
	"Choose 1 to 9 valid reference images.": "请选择 1 至 9 张有效的参考图。",
	"Choose one valid reference image.": "请选择一张有效的参考图。",
	"Reference image ready.": "参考图已就绪。",
	"Reference images ready.": "参考图片已就绪。",
	"Creating from your pose reference…": "正在根据姿态参考图生成…",
	"Editing from your reference image…": "正在根据参考图片编辑…",
	"Creating an image from your prompt…": "正在根据提示词生成图片…",
	"{cost} credits": "{cost} 积分",
	"— credits": "— 积分",
	"You're on the launch list": "已加入上线通知名单",
	"Notify me & claim {credits} credits": "订阅上线通知并领取 {credits} 积分",
	"Log in to join the launch list.": "请登录后订阅上线通知。",
	"Launch notifications are temporarily unavailable.": "上线通知暂时不可用，请稍后重试。",
	"We'll email you when paid plans open.": "付费方案开放时，我们会发送邮件通知你。",
	"Joining the launch list…": "正在加入上线通知名单…",
	"You're in. We'll email you when paid plans open.": "订阅成功，付费方案开放时会通过邮件通知你。",
	"You can attach up to 16 reference images.": "最多可上传 16 张参考图片。",
	"Invalid reference image.": "参考图片无效。",
	"Choose PNG, JPEG or WebP images.": "请选择 PNG、JPEG 或 WebP 图片。",
	"Each reference image must be non-empty and no larger than 10 MB.": "每张参考图片不能为空，且不得超过 10 MB。",
	"Reference images must total no more than 24 MB.": "参考图片总大小不得超过 24 MB。",
	"Image service returned an invalid response.": "图片服务返回了无效响应，请重试。",
	"Image generation failed.": "图片生成失败，请重试。",
	"Image generation failed. Your credits were refunded.": "图片生成失败，积分已退还。",
	"Image generation did not return a usable image. Your credits were refunded.": "未返回可用图片，积分已退还。",
	"Log in to generate images.": "请登录后生成图片。",
	"Log in to generate videos.": "请登录后生成视频。",
	"Log in to check video generation.": "请登录后查看视频进度。",
	"Log in to upload reference images.": "请登录后上传参考图片。",
	"Log in to animate this image.": "请登录后让这张图片动起来。",
	"Free trial video generation supports 768p only.": "免费试用的视频分辨率仅支持 768p。",
	"Generation limit reached. Please wait a minute and try again.": "已达到生成频率限制，请等待一分钟后重试。",
	"Please wait a minute and try again.": "请等待一分钟后重试。",
	"Reference uploads are temporarily unavailable.": "参考图上传暂时不可用，请稍后重试。",
	"Reference upload failed. Please try again.": "参考图上传失败，请重试。",
	"Choose a PNG, JPEG or WebP image.": "请选择 PNG、JPEG 或 WebP 图片。",
	"Each reference image must be 10 MB or less.": "每张参考图片不得超过 10 MB。",
	"Too many uploads. Wait a minute and try again.": "上传过于频繁，请等待一分钟后重试。",
	"Image is empty.": "图片不能为空。",
	"The file is not a valid PNG, JPEG or WebP image.": "文件不是有效的 PNG、JPEG 或 WebP 图片。",
	"A reference image expired or is unavailable. Please upload it again.": "参考图片已过期或不可用，请重新上传。",
	"A reference image expired or is unavailable. Please remove it and upload it again.": "参考图片已过期或不可用，请移除后重新上传。",
	"Image transfer is temporarily unavailable.": "图片传入暂时不可用，请稍后重试。",
	"This image is unavailable. Save it and upload it in Seedance 2.5 instead.": "图片不可用，请保存后在 Seedance 2.5 中上传。",
	"Could not retrieve this image. Please try again or save and upload it in Seedance 2.5.": "无法获取图片，请重试或保存后在 Seedance 2.5 中上传。",
	"The image link expired. Save and upload the image in Seedance 2.5 instead.": "图片链接已过期，请保存后在 Seedance 2.5 中上传。",
	"Image service returned an invalid image URL.": "图片服务返回了无效图片链接。",
	"Image service returned invalid image data.": "图片服务返回了无效图片数据。",
	"Video polling was aborted.": "已停止检查视频生成进度。",
	"Video service returned an invalid response.": "视频服务返回了无效响应，请重试。",
	"Video service returned an invalid task.": "视频服务返回了无效任务。",
	"Video service returned an invalid video URL.": "视频服务返回了无效视频链接。",
	"Video generation failed.": "视频生成失败，请重试。",
	"Video generation is still running. Return later to resume checking it.": "视频仍在生成中，稍后返回可继续查看进度。",
	"Video generation failed. Your credits were refunded.": "视频生成失败，积分已退还。",
	"This video generation task expired. Your credits were refunded.": "视频生成任务已过期，积分已退还。",
	"Video submission could not be confirmed. Your credits were refunded.": "无法确认视频提交结果，积分已退还。",
	"Video submission failed. Your credits were refunded.": "视频提交失败，积分已退还。",
	"Video submission could not be safely recorded. Please try again later.": "无法保存视频提交记录，请稍后重试。",
	"Video generation is temporarily unavailable. Please try again later.": "视频生成暂时不可用，请稍后重试。",
	"Video generation task was not found.": "找不到此视频生成任务。",
	"Video service returned an invalid task status.": "视频服务返回了无效任务状态。",
	"Choose PNG, JPEG or WebP images, up to 10 MB each.": "请选择 PNG、JPEG 或 WebP 图片，每张不超过 10 MB。",
	"Reference upload returned an invalid response.": "参考图上传返回了无效响应，请重试。",
	"Could not transfer this image. Save it, then upload it as a reference in Seedance 2.5.": "无法传入这张图片，请保存后在 Seedance 2.5 中上传为参考图片。",
	"This image link is unavailable. Save and upload the image in Seedance 2.5 instead.": "图片链接不可用，请保存图片后在 Seedance 2.5 中上传。",
	"The reference must be a PNG, JPEG or WebP image up to 10 MB.": "参考图须为 PNG、JPEG 或 WebP 图片，大小不超过 10 MB。",
	"Image transfer failed. Please try again.": "图片传入失败，请重试。",
	"Invalid reference image link. Please choose an image again.": "参考图片链接无效，请重新选择图片。",
	"This reference image expired. Please upload it again.": "参考图片已过期，请重新上传。",
	"The reference image could not be loaded.": "无法加载参考图片。",
	"The pose could not be captured.": "无法截取姿态图片。",
	"Drag a joint to pose · Click another character to select it": "拖动关节调整姿态 · 点击其他角色以选中",
	"Drag an arrow or plane to move · Drag the center to move freely": "拖动箭头或平面移动 · 拖动中心可自由移动",
	"Drag a colored ring to rotate the selected object": "拖动彩色圆环旋转选中的物体",
	"Drag a scale handle to resize proportionally": "拖动缩放控制点按比例调整大小",
	"Pose change undone": "已撤销姿态修改",
	"Pose change restored": "已恢复姿态修改",
	"{actor} selected · choose Pose, Move, Rotate or Scale": "已选中 {actor} · 可调整姿态、移动、旋转或缩放",
	"Moving {joint} · release to set the pose": "正在移动 {joint} · 松开即可设置姿态",
	"Transform applied · drag again to refine · Undo to restore": "变换已应用 · 继续拖动可微调 · 撤销可恢复",
	"Click a character to select it · Left-drag empty space to orbit · Right-drag / Shift + left-drag to pan": "点击角色以选中 · 在空白处左键拖动旋转视角 · 右键或 Shift + 左键拖动平移",
	"Drag a joint handle · Right-drag / Shift + left-drag to pan · Scroll to zoom": "拖动关节控制点 · 右键或 Shift + 左键拖动平移 · 滚轮缩放",
	"Neutral pose restored · drag a handle to refine it": "已恢复初始姿态 · 拖动控制点继续调整",
	"{preset} · drag a handle to refine it": "{preset} · 拖动控制点继续调整",
	"Object removed · Undo to restore it": "物体已移除 · 撤销可恢复",
	"Choose a model and add a character to begin": "选择模型并添加角色即可开始",
	"{prop} added · use Move, Rotate or Scale to place it": "已添加{prop} · 使用移动、旋转或缩放调整位置",
	"Link copied · anyone with it can open and edit this scene": "链接已复制 · 获得链接的人可以打开和编辑此场景",
	"Your scene link is ready · copy the selected link": "场景链接已生成 · 请复制选中的链接",
	"Unable to create a link · try a smaller scene or a current browser": "无法创建链接 · 请减少场景物体或使用较新的浏览器",
	"Pose mirrored · Undo to restore": "姿态已镜像 · 撤销可恢复",
	"Camera view updated · drag empty space to fine-tune": "视角已更新 · 拖动空白处继续微调",
	"Capturing pose…": "正在截取姿态…",
	"Image copied · paste it into your image tool": "图片已复制 · 可粘贴到图片工具",
	"Clipboard unavailable · PNG downloaded instead": "剪贴板不可用 · 已改为下载 PNG",
	"PNG downloaded · ready to use anywhere": "PNG 已下载 · 可用于其他工具",
	"Pose reference captured · continue in the image workspace": "姿态参考图已截取 · 继续在图片工作区创作",
	"Copy unavailable · use Download PNG instead": "无法复制 · 请使用下载 PNG",
	"The pose could not be captured · please try again": "无法截取姿态图片 · 请重试",
	"Pose to Image": "姿势生图",
	"Loading character…": "正在加载角色…",
	"Drag handles to pose · Left-drag empty space to orbit · Right-drag / Shift + left-drag to pan · Scroll to zoom": "拖动控制点调整姿势 · 在空白处左键拖动旋转视角 · 右键拖动或 Shift + 左键拖动平移 · 滚轮缩放",
	"This character could not be loaded · click Add character to retry": "无法加载角色 · 点击添加角色以重试",
	"Scene opened · select any object to keep editing": "场景已打开 · 选择任意物体继续编辑",
	"This scene could not be opened · a fresh scene is ready": "无法打开此场景 · 已创建新场景",
	Female: "女性",
	Male: "男性",
	Cat: "猫",
	Dog: "狗",
	Horse: "马",
	Chair: "椅子",
	Stool: "凳子",
	Table: "桌子",
	Box: "方盒",
	Ball: "球",
	Staff: "长杆",
	Head: "头部",
	Chest: "胸部",
	Pelvis: "骨盆",
	Body: "身体",
	Tail: "尾巴",
	"L Shoulder": "左肩",
	"R Shoulder": "右肩",
	"L Elbow": "左肘",
	"R Elbow": "右肘",
	"L Hand": "左手",
	"R Hand": "右手",
	"L Knee": "左膝",
	"R Knee": "右膝",
	"L Foot": "左脚",
	"R Foot": "右脚",
	"Front Left knee": "左前膝",
	"Front Right knee": "右前膝",
	"Hind Left knee": "左后膝",
	"Hind Right knee": "右后膝",
	"Front Left paw": "左前爪",
	"Front Right paw": "右前爪",
	"Hind Left paw": "左后爪",
	"Hind Right paw": "右后爪",
	All: "全部",
	Standing: "站立",
	Movement: "运动",
	"Head & gestures": "头部与动作",
	Resting: "休息",
	Gesture: "手势",
	Action: "动作",
	Seated: "坐姿",
	Floor: "地面姿势",
	Neutral: "自然站姿",
	Relaxed: "放松站姿",
	"Arms out": "双臂展开",
	"Reach up": "向上伸手",
	Celebrate: "庆祝",
	"Point ahead": "向前指",
	"Crossed arms": "双臂交叉",
	Kneeling: "跪姿",
	Jogging: "慢跑",
	"T-pose": "T 字站姿",
	Wave: "挥手",
	Point: "指向",
	Present: "展示",
	"Hands up": "双手举起",
	"Hands on hips": "双手叉腰",
	Thinking: "思考",
	Walking: "行走",
	Sprint: "冲刺",
	Balance: "保持平衡",
	"Boxing guard": "拳击防守",
	Lunge: "弓步",
	"Seated reach": "坐姿前伸",
	"Wide seated": "宽腿坐姿",
	Squat: "深蹲",
	"Both knees": "双膝跪地",
	"Floor seated": "坐在地上",
	Attention: "立正",
	"One hand on hip": "单手叉腰",
	"Model stance": "模特站姿",
	Salute: "敬礼",
	"On the phone": "打电话",
	Shrug: "耸肩",
	"Overhead stretch": "向上伸展",
	"Straight punch": "直拳",
	"Front kick": "前踢",
	"Side lunge": "侧弓步",
	"Hands on lap": "双手放在膝上",
	"Seated lean": "坐姿前倾",
	Running: "奔跑",
	"Look left": "向左看",
	"Look right": "向右看",
	Alert: "警觉",
	Sniffing: "嗅闻",
	Sitting: "坐下",
	"Lying down": "躺下",
	"Raise paw": "抬爪",
	Stretching: "伸展",
	Crouching: "伏低",
	"Play bow": "邀玩姿势",
	"Tail to side": "尾巴偏向一侧",
	Grazing: "吃草",
	Trotting: "小跑",
	Cantering: "慢速奔跑",
	"Rest hind hoof": "后蹄放松"
});
function a() {
	return e(globalThis.window?.location?.pathname || globalThis.location?.pathname || "/");
}
function o(e, n = {}, o = a()) {
	let s = String(e ?? "");
	return r(t((o === "zh" && Object.hasOwn(i, s) ? i[s] : s).replace(/\{([a-zA-Z][\w]*)\}/g, (e, t) => Object.hasOwn(n, t) ? String(n[t]) : e)));
}
var s = Object.freeze({
	FREE_BUDGET_EXCEEDED: "Free generation is temporarily limited by a safety budget. This attempt was not charged; your remaining allowance is unchanged.",
	NETWORK_FREE_BUDGET_EXCEEDED: "The free trial is temporarily unavailable on this network. Log in and buy credits to continue.",
	AUTH_REQUIRED: "Please log in to continue.",
	INSUFFICIENT_CREDITS: "Insufficient credits. Please check your balance.",
	RATE_LIMITED: "Too many requests. Please try again later.",
	IMAGE_RATE_LIMITED: "Too many requests. Please try again later.",
	VIDEO_RATE_LIMITED: "Too many requests. Please try again later.",
	IMAGE_GENERATION_FAILED: "Image generation failed.",
	VIDEO_GENERATION_FAILED: "Video generation failed.",
	VIDEO_TASK_EXPIRED: "Video generation failed. Your credits were refunded.",
	VIDEO_TASK_NOT_FOUND: "This video task could not be found.",
	SERVICE_UNAVAILABLE: "The generation service is temporarily unavailable. Please try again later.",
	IMAGE_SERVICE_UNAVAILABLE: "The generation service is temporarily unavailable. Please try again later.",
	VIDEO_SERVICE_UNAVAILABLE: "The generation service is temporarily unavailable. Please try again later."
}), c = Object.freeze({
	"Please log in to continue.": "请登录后继续。",
	"Insufficient credits. Please check your balance.": "积分不足，请查看余额。",
	"Too many requests. Please try again later.": "请求过于频繁，请稍后重试。",
	"This video task could not be found.": "找不到此视频任务。",
	"The generation service is temporarily unavailable. Please try again later.": "生成服务暂时不可用，请稍后重试。"
});
function l(e, n = "", l = "Image generation failed.", u = a()) {
	let d = String(e || l);
	if (n === "FREE_BUDGET_EXCEEDED") return o(s[n], {}, u);
	if (u !== "zh") return r(t(d));
	if (Object.hasOwn(i, d)) return o(d, {}, u);
	let f = s[n];
	return f ? c[f] || o(f, {}, u) : /[\u3400-\u9fff]/u.test(d) ? r(t(d)) : o(l, {}, u);
}
//#endregion
//#region app/guest-video-input.mjs
function u(e, t) {
	return !Number.isInteger(t) || t < 0 ? !1 : e === void 0 ? t <= 1 : e === "text" ? t === 0 : e === "reference" ? t >= 1 && t <= 5 : e === "frames" && t >= 1 && t <= 2;
}
//#endregion
//#region app/paid-video-input.mjs
function d(e, t) {
	return e === "text" ? t === 0 : e === "reference" ? t >= 1 && t <= 9 : e === "frames" && t >= 1 && t <= 2;
}
//#endregion
//#region app/reference-mentions.mjs
var f = () => /(?<![a-zA-Z0-9_])@(?:Image\s*|图片\s*|图\s*)(\d+)(?!\d)|<Picture\s*(\d+)>/giu;
function p(e, t) {
	return String(e || "").replace(f(), (e, n, r) => {
		let i = Number(n || r);
		if (i < 1 || i > t) throw Error("A referenced image is missing. Check the image numbers in your prompt.");
		return `<Picture ${i}>`;
	});
}
function m(e, t) {
	let n = t + 1;
	return [...e.matchAll(f())].some((e) => Number(e[1] || e[2]) === n) ? null : e.replace(f(), (e, t, r) => Number(t || r) > n ? e.replace(/\d+/, String(Number(t || r) - 1)) : e);
}
function h(e, t) {
	let n = e.slice(0, t).match(/(?<![a-zA-Z0-9_])@((?:I(?:m(?:a(?:g(?:e)?)?)?)?|图(?:片)?)?\s*\d*)$/iu);
	return n ? {
		start: t - n[0].length,
		query: n[1].trim()
	} : null;
}
function g(e, { zh: t = !1, onError: n = () => {} } = {}) {
	let r = (e, n) => t ? n : e, i = document.createElement("small");
	i.className = "reference-mention-hint", i.textContent = r("Type @ to reference an image.", "输入 @ 选择参考图。");
	let a = document.createElement("div");
	if (a.className = "reference-mention-menu", a.hidden = !0, a.id = `reference-mentions-${Math.random().toString(36).slice(2)}`, a.setAttribute("role", "listbox"), a.setAttribute("aria-label", r("Reference images", "参考图")), e.after(a, i), !document.getElementById("reference-mention-style")) {
		let e = document.createElement("style");
		e.id = "reference-mention-style", e.textContent = ".reference-mention-menu[hidden],.reference-mention-hint[hidden]{display:none!important}.reference-mention-hint{display:block;color:#94aab9;font:12px/1.5 sans-serif;margin:7px 0}.reference-mention-menu{position:relative;z-index:5;max-height:240px;overflow:auto;margin-top:6px;padding:6px;background:#13212c;border:1px solid #375d6c;border-radius:12px;box-shadow:0 12px 28px #0006}.reference-mention-menu button{display:flex;align-items:center;gap:12px;width:100%;padding:8px;border:0;border-radius:7px;background:transparent;color:#f1f6fb;text-align:left;font:500 14px/1.4 sans-serif;cursor:pointer}.reference-mention-menu button[aria-selected=true]{background:#284858}.reference-mention-menu img{width:48px;height:40px;object-fit:contain;border-radius:5px;background:#080d12}", document.head.append(e);
	}
	let o = [], s = !1, c = 0, l = null, u = [], d, f = new Map([
		"role",
		"aria-autocomplete",
		"aria-controls",
		"aria-expanded",
		"aria-activedescendant"
	].map((t) => [t, e.getAttribute(t)]));
	function p() {
		a.hidden = !0, e.setAttribute("aria-expanded", "false"), e.removeAttribute("aria-activedescendant");
	}
	function g(t) {
		if (!l || !u[t]) return;
		let n = u[t].number;
		e.setRangeText(`@Image ${n} `, l.start, e.selectionStart, "end"), p(), e.focus({ preventScroll: !0 }), e.dispatchEvent(new Event("input", { bubbles: !0 }));
	}
	function _() {
		[...a.children].forEach((e, t) => e.setAttribute("aria-selected", String(t === c)));
		let t = a.children[c];
		t && e.setAttribute("aria-activedescendant", t.id);
	}
	function v() {
		if (!s || e.disabled || document.activeElement !== e || e.selectionStart !== e.selectionEnd || (clearTimeout(d), l = h(e.value, e.selectionStart), !l)) return p();
		let t = l.query.match(/\d+/)?.[0];
		if (u = o.map((e, t) => ({
			...e,
			number: t + 1
		})).filter((e) => !t || String(e.number).startsWith(t)), !u.length) return p();
		c = 0, a.replaceChildren(), u.forEach((e, t) => {
			let n = document.createElement("button");
			n.type = "button", n.id = `${a.id}-${t}`, n.setAttribute("role", "option");
			let i = document.createElement("img");
			i.src = e.url, i.alt = "", n.append(i, document.createTextNode(r(`Image ${e.number}`, `参考图 ${e.number}`))), n.onpointerdown = (e) => e.preventDefault(), n.onclick = () => g(t), a.append(n);
		}), a.hidden = !1, e.setAttribute("aria-expanded", "true"), _();
	}
	function y(e) {
		e.isComposing || a.hidden || (["ArrowDown", "ArrowUp"].includes(e.key) ? (e.preventDefault(), c = (c + (e.key === "ArrowDown" ? 1 : u.length - 1)) % u.length, _(), a.children[c]?.scrollIntoView({ block: "nearest" })) : e.key === "Enter" ? (e.preventDefault(), g(c)) : e.key === "Escape" && (e.preventDefault(), p()));
	}
	let b = () => {
		d = setTimeout(p, 120);
	};
	for (let t of [
		"input",
		"click",
		"focus"
	]) e.addEventListener(t, v);
	return e.addEventListener("keydown", y), e.addEventListener("blur", b), {
		update(t) {
			if (o = t.references, s = t.enabled, i.hidden = !s, s) e.setAttribute("role", "combobox"), e.setAttribute("aria-autocomplete", "list"), e.setAttribute("aria-controls", a.id);
			else {
				p();
				for (let [t, n] of f) n === null ? e.removeAttribute(t) : e.setAttribute(t, n);
			}
			v();
		},
		beforeRemove(t) {
			if (!s) return !0;
			let i = m(e.value, t);
			return i === null ? (n(r(`Remove the reference to Image ${t + 1} from your prompt first.`, `请先删除提示词中对参考图 ${t + 1} 的引用，再移除图片。`)), !1) : (e.value = i, e.dispatchEvent(new Event("input", { bubbles: !0 })), !0);
		},
		destroy() {
			clearTimeout(d), a.remove(), i.remove();
			for (let t of [
				"input",
				"click",
				"focus"
			]) e.removeEventListener(t, v);
			e.removeEventListener("keydown", y), e.removeEventListener("blur", b);
			for (let [t, n] of f) n === null ? e.removeAttribute(t) : e.setAttribute(t, n);
		}
	};
}
//#endregion
//#region app/video-reference-frame.mjs
var _ = Object.freeze({
	"16:9": {
		width: 1344,
		height: 768
	},
	"9:16": {
		width: 768,
		height: 1344
	},
	"1:1": {
		width: 768,
		height: 768
	}
});
function v(e) {
	if (typeof e != "string" || !Object.hasOwn(_, e)) throw RangeError(o("Choose a supported video aspect ratio."));
	return { ..._[e] };
}
function y(e, t, n) {
	let { width: r, height: i } = v(n);
	if (![e, t].every((e) => Number.isFinite(e) && e > 0)) throw RangeError(o("Could not prepare the reference image. Please choose it again."));
	let a = Math.min(r / e, i / t), s = e * a, c = t * a;
	return {
		width: r,
		height: i,
		drawX: Math.max(0, (r - s) / 2),
		drawY: Math.max(0, (i - c) / 2),
		drawWidth: s,
		drawHeight: c
	};
}
function b(e) {
	if (e?.aborted) throw e.reason instanceof Error ? e.reason : new DOMException(o("Video polling was aborted."), "AbortError");
}
async function x(e) {
	if (typeof globalThis.createImageBitmap == "function") {
		let t = await globalThis.createImageBitmap(e, { imageOrientation: "from-image" });
		return {
			image: t,
			width: t.width,
			height: t.height,
			close: () => t.close()
		};
	}
	let t = URL.createObjectURL(e);
	try {
		let e = new Image();
		return await new Promise((n, r) => {
			e.onload = n, e.onerror = r, e.src = t;
		}), e.onload = e.onerror = null, {
			image: e,
			width: e.naturalWidth,
			height: e.naturalHeight,
			close: () => URL.revokeObjectURL(t)
		};
	} catch (e) {
		throw URL.revokeObjectURL(t), e;
	}
}
async function S(e, { aspectRatio: t = "16:9", signal: n, decodeImage: r = x, createCanvas: i = () => document.createElement("canvas") } = {}) {
	b(n), v(t);
	let a, s;
	try {
		a = await r(e), b(n);
		let o = y(a.width, a.height, t);
		s = i(), s.width = o.width, s.height = o.height;
		let c = s.getContext("2d", { alpha: !1 });
		if (!c) throw Error("Canvas unavailable");
		c.fillStyle = "#000000", c.fillRect(0, 0, o.width, o.height), c.imageSmoothingEnabled = !0, c.imageSmoothingQuality = "high", c.drawImage(a.image, o.drawX, o.drawY, o.drawWidth, o.drawHeight);
		let l = await new Promise((e) => s.toBlob(e, "image/png"));
		if (b(n), !l || l.type !== "image/png" || !l.size || l.size > 10485760) throw Error("Image encoding failed");
		return l;
	} catch (e) {
		throw e?.name === "AbortError" ? e : Error(o("Could not prepare the reference image. Please choose it again."));
	} finally {
		try {
			a?.close?.();
		} finally {
			s && (s.width = 0, s.height = 0);
		}
	}
}
//#endregion
//#region assets/guest-device.mjs
var C = "x-seedance-device", w = [
	"Arial",
	"Arial Black",
	"Calibri",
	"Cambria",
	"Candara",
	"Consolas",
	"Courier New",
	"Georgia",
	"Helvetica Neue",
	"Menlo",
	"Microsoft YaHei",
	"Noto Sans CJK SC",
	"Noto Sans",
	"PingFang SC",
	"Segoe UI",
	"SimSun",
	"Tahoma",
	"Times New Roman",
	"Ubuntu",
	"Verdana"
];
function T(e) {
	let t = String(e || "").toLowerCase().trim();
	return /swiftshader|llvmpipe|software|microsoft basic|unknown/.test(t) ? "" : (t.startsWith("angle (") && (t = t.slice(7).split(",")[1]?.trim() || ""), t = t.replace(/^angle metal renderer:\s*/, ""), t = t.replace(/\(0x[0-9a-f]+\)/g, "").replace(/\b(?:direct3d|opengl|metal|vulkan).*$/, "").replace(/\/pcie.*$/, "").replace(/\((?:r|tm)\)/g, "").replace(/[^a-z0-9]+/g, " ").trim(), t.length >= 7 && /\d|radeon|intel.*(?:uhd|iris|hd graphics)/.test(t) ? t : "");
}
function ee(e = globalThis) {
	let t;
	try {
		if (!e.document?.createElement || !e.screen || !e.navigator) return null;
		t = e.document.createElement("canvas").getContext("webgl");
		let n = t?.getExtension("WEBGL_debug_renderer_info");
		if (!n) return null;
		let r = t.getParameter(n.UNMASKED_RENDERER_WEBGL), i = e.document.createElement("canvas").getContext("2d");
		if (!i) return null;
		let a = [
			"monospace",
			"sans-serif",
			"serif"
		], o = (e) => (i.font = `72px ${e}`, i.measureText("mmmmmmmmmmlliWW0123456789").width), s = a.map(o), c = w.filter((e) => a.some((t, n) => o(`"${e}",${t}`) !== s[n])), l = e.navigator.userAgent || "";
		return {
			platform: /android/i.test(l) ? "android" : /iphone|ipad|ipod/i.test(l) ? "ios" : /windows/i.test(l) ? "windows" : /mac/i.test(l) ? "mac" : /linux|cros/i.test(l) ? "linux" : "",
			renderer: r,
			fonts: c,
			screen: [
				e.screen.width,
				e.screen.height,
				e.screen.colorDepth
			],
			cores: e.navigator.hardwareConcurrency,
			timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
		};
	} catch {
		return null;
	} finally {
		try {
			t?.getExtension("WEBGL_lose_context")?.loseContext();
		} catch {}
	}
}
async function E(e, t = globalThis.crypto) {
	try {
		if (!e || !t?.subtle) return null;
		let n = T(e.renderer), [r, i, a] = e.screen || [], o = [...new Set(e.fonts || [])].sort();
		if (!n || ![
			"windows",
			"mac",
			"linux",
			"android",
			"ios"
		].includes(e.platform) || ![
			r,
			i,
			a,
			e.cores
		].every((e) => Number.isSafeInteger(e) && e > 0) || o.length < 3 || !e.timezone) return null;
		let s = [
			"v1",
			e.platform,
			n,
			[r, i].sort((e, t) => e - t),
			a,
			e.cores,
			e.timezone,
			o
		], c = await t.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(s)));
		return `v1:${Array.from(new Uint8Array(c), (e) => e.toString(16).padStart(2, "0")).join("")}`;
	} catch {
		return null;
	}
}
var D;
async function te() {
	if (!globalThis.document) return {};
	D ??= E(ee());
	let e = await D;
	return e ? { [C]: e } : {};
}
//#endregion
//#region app/guest-video-verification-ui.mjs
var O = "seedance-verification-styles", ne = Object.freeze({
	shield: "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"m12 3 8 3v5c0 4.5-3.2 8-8 10-4.8-2-8-5.5-8-10V6l8-3Z\"/><path d=\"m8.5 11.5 2.4 2.4 4.6-4.8\"/></svg>",
	check: "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"m5 12 4.5 4.5L19 7\"/></svg>",
	close: "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"m7 7 10 10M17 7 7 17\"/></svg>",
	arrow: "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M5 12h14m-5-5 5 5-5 5\"/></svg>"
});
function k() {
	if (document.getElementById(O)) return;
	let e = document.createElement("style");
	e.id = O, e.textContent = "\n    .sv-card,.sv-card *{box-sizing:border-box}\n    .sv-card{position:relative;color:#edf3f4;background:linear-gradient(145deg,#192227,#12191e 68%);border:1px solid #314147;border-radius:24px;padding:28px;font:400 15px/1.6 Inter,ui-sans-serif,system-ui,-apple-system,\"Segoe UI\",sans-serif;box-shadow:0 28px 90px #0005;isolation:isolate}\n    .sv-card::before{content:\"\";position:absolute;top:-1px;left:28px;right:28px;height:1px;background:linear-gradient(90deg,transparent,#78ded477,transparent);pointer-events:none}\n    dialog.sv-card{width:400px;max-width:calc(100vw - 24px);max-height:calc(100dvh - 32px);margin:auto;overflow:auto}\n    dialog.sv-card::backdrop{background:#05090db8;backdrop-filter:blur(8px)}\n    .sv-heading{display:flex;align-items:center;gap:13px;margin:0 30px 20px 0}\n    .sv-mark{display:flex;align-items:center;justify-content:center;flex:none;width:42px;height:46px;color:#81e3d9;background:linear-gradient(150deg,#78ded41e,#78ded405);border-radius:13px}\n    .sv-mark svg{width:27px;height:27px;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}\n    .sv-eyebrow{color:#89a5ac;font-size:10px;line-height:1.4;font-weight:650;letter-spacing:.15em;margin:0 0 3px}\n    .sv-card .sv-title{font:650 22px/1.3 Inter,ui-sans-serif,system-ui,-apple-system,\"Segoe UI\",sans-serif;color:#f1f6f7;letter-spacing:-.02em;margin:0}\n    .sv-card .sv-description{color:#aabcc2;font-size:14px;line-height:1.7;margin:0 0 20px}\n    .sv-close{position:absolute;right:17px;top:17px;display:grid;place-items:center;width:32px;height:32px;padding:6px;background:none;border:0;border-radius:8px;color:#81979f;cursor:pointer}\n    .sv-close:hover{color:#eef6f6;background:#ffffff0a}\n    .sv-close svg{width:18px;height:18px;stroke:currentColor;stroke-width:1.7;stroke-linecap:round}\n    .sv-widget{display:flex;justify-content:center;align-items:center;min-height:68px;max-width:100%;margin:2px 0 18px}\n    .sv-widget-loading{display:flex;align-items:center;gap:9px;color:#91a7ae;font-size:13px}\n    .sv-spinner{width:14px;height:14px;border:1.5px solid #78ded42e;border-top-color:#78ded4;border-radius:50%;animation:sv-spin .8s linear infinite;flex:none}\n    .sv-foot{display:flex;align-items:center;gap:7px;color:#7e969e;font-size:12px;line-height:1.6;margin:0}\n    .sv-foot svg{width:15px;height:15px;flex:none;stroke:#6ca59f;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}\n    .sv-actions{display:flex;justify-content:flex-end;align-items:center;margin:20px 0 -7px;padding-top:14px;border-top:1px solid #ffffff0a}\n    .sv-cancel{padding:7px 0 7px 14px;color:#a1b4ba;background:transparent;border:0;cursor:pointer;font-family:inherit;font-size:13px;font-weight:500;line-height:1.4}\n    .sv-cancel:hover{color:#f2f8f8}\n    .sv-card button:focus-visible,.sv-card a:focus-visible,.sv-page a:focus-visible{outline:2px solid #78ded4;outline-offset:4px}\n    .sv-page{margin:0;min-height:100dvh;background:radial-gradient(ellipse at 50% 36%,#203d4138,transparent 58%),#0c1115;color:#edf3f4;font:400 14px/1.6 Inter,ui-sans-serif,system-ui,-apple-system,\"Segoe UI\",sans-serif;display:grid;grid-template-rows:auto 1fr auto}\n    .sv-page-header{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:26px 36px}\n    .sv-brand{display:flex;align-items:center;gap:10px;color:#edf3f4;text-decoration:none;font-size:14px;font-weight:700;letter-spacing:.02em}\n    .sv-brand img{width:27px;height:27px;object-fit:contain}\n    .sv-back{color:#91a7ae;text-decoration:none;font-size:12px;white-space:nowrap}\n    .sv-back:hover{color:#81e3d9}\n    .sv-page-main{display:grid;place-items:center;padding:32px 20px 72px}\n    .sv-page-main>.sv-card{width:100%;max-width:424px;padding:30px}\n    .sv-page-main>.sv-card .sv-heading{margin-bottom:24px}\n    .sv-primary{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;padding:13px 18px;min-height:48px;border:1px solid #ffffff0d;border-radius:12px;background:#315bd4;color:#fff;text-decoration:none;font:600 15px/1.4 Inter,ui-sans-serif,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 18px #244bb325;transition:background .16s,transform .16s}\n    .sv-primary:hover{background:#3d69e8;transform:translateY(-1px)}\n    .sv-primary:disabled{opacity:.65;cursor:wait;transform:none}\n    .sv-primary svg{width:17px;height:17px;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}\n    .sv-note{color:#81989f;font-size:12px;line-height:1.7;margin:17px 0 0;text-align:center}\n    .sv-result{margin:0 0 22px}\n    .sv-result-row{display:flex;align-items:center;gap:9px;color:#c4d8d8;font-size:13px;padding:7px 0}\n    .sv-result-row svg{width:17px;height:17px;flex:none;stroke:#81e3d9;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}\n    .sv-trial-note{font-size:13px;line-height:1.7;color:#d6bf93;margin:0 0 22px;padding-top:14px;border-top:1px solid #ffffff0a}\n    .sv-page-footer{text-align:center;color:#536d76;font-size:11px;padding:0 20px 22px;letter-spacing:.04em}\n    .sv-card [hidden]{display:none!important}\n    @keyframes sv-spin{to{transform:rotate(360deg)}}\n    @media(max-width:480px){.sv-page-header{padding:20px}.sv-page-main{padding:20px 16px 54px}.sv-page-main>.sv-card{padding:25px 22px;border-radius:21px}dialog.sv-card{padding:24px 20px;border-radius:21px}}\n    @media(prefers-reduced-motion:reduce){.sv-spinner{animation:none}.sv-primary{transition:none}}\n  ", document.head.append(e);
}
//#endregion
//#region app/guest-video-verification.mjs
var A, j = !1;
function M() {
	return globalThis.turnstile?.render ? Promise.resolve(globalThis.turnstile) : A || (A = new Promise((e, t) => {
		let n = document.createElement("script"), r = setTimeout(() => i(Error(o("Verification could not load. Please try again."))), 15e3);
		function i(i) {
			clearTimeout(r), n.onload = n.onerror = null, i ? (n.remove(), A = void 0, t(i)) : e(globalThis.turnstile);
		}
		n.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit", n.async = !0, n.onload = () => globalThis.turnstile?.render ? i() : i(Error(o("Verification could not load. Please try again."))), n.onerror = () => i(Error(o("Verification could not load. Please try again."))), document.head.append(n);
	}), A);
}
async function re() {
	try {
		return await M(), !0;
	} catch {
		return !1;
	}
}
async function N({ siteKey: e, action: t, signal: n }) {
	if (n?.throwIfAborted(), j) throw Error(o("Please complete the security check to continue."));
	if (!e || ![
		"guest_video_generate",
		"guest_video_reference",
		"guest_image_generate"
	].includes(t)) throw Error(o("Verification failed. Please try again."));
	j = !0, k();
	let r = document.activeElement, i = document.createElement("dialog");
	i.className = "sv-card", i.setAttribute("aria-label", o("Security check"));
	let a = document.createElement("div");
	a.className = "sv-heading";
	let s = document.createElement("span");
	s.className = "sv-mark", s.innerHTML = ne.shield;
	let c = document.createElement("div"), l = document.createElement("p");
	l.className = "sv-eyebrow", l.textContent = "SEEDANCE";
	let u = document.createElement("h2");
	u.className = "sv-title", u.textContent = o("Security check"), c.append(l, u), a.append(s, c);
	let d = document.createElement("p");
	d.className = "sv-description", d.id = "sv-verification-description", d.textContent = o("Please complete the security check to continue."), i.setAttribute("aria-describedby", d.id);
	let f = document.createElement("button");
	f.type = "button", f.className = "sv-close", f.setAttribute("aria-label", o("Cancel")), f.innerHTML = ne.close;
	let p = document.createElement("div");
	p.className = "sv-widget";
	let m = document.createElement("span");
	m.className = "sv-widget-loading", m.setAttribute("role", "status");
	let h = document.createElement("span");
	h.className = "sv-spinner", h.setAttribute("aria-hidden", "true"), m.append(h, o("Loading security check…")), p.append(m);
	let g = document.createElement("p");
	g.className = "sv-foot", g.innerHTML = ne.check, g.append(o("You will continue automatically after verification."));
	let _ = document.createElement("div");
	_.className = "sv-actions";
	let v = document.createElement("button");
	v.type = "button", v.className = "sv-cancel", v.textContent = o("Back to creating"), _.append(v), i.append(f, a, d, p, g, _), document.body.append(i), i.showModal();
	let y, b, x, S;
	try {
		return await new Promise((r, a) => {
			let s = !1, c = (e, t) => {
				s || (s = !0, e ? a(e) : r(t));
			}, l = () => c(Object.assign(Error(o("Verification cancelled. Please try again.")), { code: "GUEST_VERIFICATION_CANCELLED" }));
			if (S = () => c(n.reason || new DOMException("Aborted", "AbortError")), n?.addEventListener("abort", S, { once: !0 }), n?.aborted) {
				S();
				return;
			}
			v.onclick = l, f.onclick = l, i.addEventListener("cancel", (e) => {
				e.preventDefault(), l();
			}), x = setTimeout(() => c(Error(o("Verification timed out. Please try again."))), 12e4), M().then((n) => {
				s || (y = n, m.remove(), b = y.render(p, {
					sitekey: e,
					action: t,
					theme: "dark",
					size: matchMedia("(max-width: 365px)").matches ? "compact" : "flexible",
					callback: (e) => c(null, e),
					"error-callback": () => (c(Error(o("Verification failed. Please try again."))), !0),
					"expired-callback": () => c(Error(o("Verification timed out. Please try again."))),
					"timeout-callback": () => c(Error(o("Verification timed out. Please try again.")))
				}));
			}).catch((e) => c(e));
		});
	} finally {
		if (clearTimeout(x), S && n?.removeEventListener("abort", S), b !== void 0) try {
			y.remove(b);
		} catch {}
		i.close(), i.remove(), j = !1, r?.isConnected && r.focus();
	}
}
async function P(e, t, n = fetch, r = N, i = () => {}) {
	let a = await n(e, t);
	if (a.status !== 403) return a;
	let o = await a.clone().json().catch(() => null);
	if (o?.code !== "GUEST_VERIFICATION_REQUIRED" || !o.verification?.siteKey) return a;
	i("verifying");
	let s = await r({
		...o.verification,
		signal: t.signal
	});
	t.signal?.throwIfAborted(), i("submitting");
	let c = new Headers(t.headers);
	return c.set("x-seedance-verification", s), n(e, {
		...t,
		headers: c
	});
}
//#endregion
//#region app/video-generation.mjs
var F = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i, ie = /* @__PURE__ */ new Set([
	"succeeded",
	"failed",
	"expired",
	"submission_unknown"
]), I = /* @__PURE__ */ new Set([
	408,
	425,
	429,
	500,
	502,
	503,
	504
]);
function L(e, t = {}) {
	return Object.assign(Error(o(e)), t);
}
function ae(e, { existingCount: t = 0, maxBytes: n = 10485760 } = {}) {
	if (!Array.isArray(e) || e.length + t > 9) throw L(o("Seedance 2.5 supports up to 9 reference images."));
	if (e.some((e) => ![
		"image/png",
		"image/jpeg",
		"image/webp"
	].includes(e?.type) || !e.size || e.size > n)) throw L(`Choose PNG, JPEG or WebP images, up to ${n / 1024 / 1024} MB each.`);
}
function R() {
	return new DOMException(o("Video polling was aborted."), "AbortError");
}
function z(e) {
	if (e?.aborted) throw e.reason instanceof Error ? e.reason : R();
}
function oe(e) {
	let t = Number(e.headers.get("x-seedance-credit-cost")), n = Number(e.headers.get("x-seedance-credit-remaining")), r = e.headers.get("x-seedance-credit-scope");
	return Number.isSafeInteger(t) && t > 0 && Number.isSafeInteger(n) && n >= 0 ? {
		cost: t,
		remaining: n,
		...r === "guest-video" || r === "account" ? { context: r } : {}
	} : null;
}
async function se(e) {
	try {
		return await e.json();
	} catch {
		throw L(o("Video service returned an invalid response."), {
			status: e.status,
			code: "INVALID_VIDEO_RESPONSE",
			terminal: !1
		});
	}
}
function B(e) {
	let t = String(e || "");
	if (!F.test(t)) throw L(o("Video service returned an invalid task."), {
		code: "INVALID_VIDEO_TASK",
		terminal: !1
	});
	return t;
}
function V(e, t) {
	let n = B(e?.task?.id);
	if (t && n !== t) throw L(o("Video service returned an invalid task."), {
		code: "INVALID_VIDEO_TASK",
		terminal: !1
	});
	return n;
}
function ce(e) {
	try {
		let t = new URL(String(e || ""));
		if (t.protocol !== "https:" || t.username || t.password) throw Error("unsafe");
		return t.href;
	} catch {
		throw L(o("Video service returned an invalid video URL."), {
			code: "INVALID_VIDEO_RESULT",
			terminal: !0,
			taskStatus: "succeeded"
		});
	}
}
function le(e, { nowImpl: t, maxRetryAfterMs: n }) {
	let r = e.headers.get("retry-after")?.trim();
	if (!r) return null;
	let i;
	if (/^\d+$/.test(r)) i = Number(r) * 1e3;
	else {
		let e = Date.parse(r);
		i = Number.isFinite(e) ? Math.max(0, e - t()) : NaN;
	}
	return Number.isSafeInteger(i) && i >= 0 && i <= n ? i : null;
}
function ue(e, { signal: t } = {}) {
	return z(t), new Promise((n, r) => {
		let i = setTimeout(a, e);
		function a() {
			t?.removeEventListener("abort", o), n();
		}
		function o() {
			clearTimeout(i), t?.removeEventListener("abort", o), r(t.reason instanceof Error ? t.reason : R());
		}
		t?.addEventListener("abort", o, { once: !0 });
	});
}
function H(e, t, n) {
	let r = typeof t?.task?.status == "string" ? t.task.status : void 0;
	return L(l(t?.message, t?.code, "Video generation failed."), {
		status: e.status,
		code: String(t?.code || "VIDEO_GENERATION_FAILED"),
		...n ? { credits: n } : {},
		...r ? { taskStatus: r } : {},
		terminal: ie.has(r)
	});
}
async function de({ taskId: e, fetchImpl: t = globalThis.fetch, waitImpl: n = ue, nowImpl: r = Date.now, maxDurationMs: i = 6e5, initialDelayMs: a = 1e3, maxDelayMs: s = 8e3, maxRetryAfterMs: c = 3e4, signal: l, onStatus: u = () => {}, initialCredits: d = null } = {}) {
	let f = B(e), p = r(), m = Math.max(0, Math.min(Number(a) || 1e3, Number(s) || 8e3)), h = Math.max(m, Number(s) || 8e3), g = Math.max(1, Number(i) || 6e5), _ = d;
	async function v(e, t) {
		let i = r() - p, a = g - i;
		if (a <= 0) throw L(o("Video generation is still running. Return later to resume checking it."), {
			code: "VIDEO_CLIENT_TIMEOUT",
			terminal: !1,
			taskId: f
		});
		let s = t ? le(e, {
			nowImpl: r,
			maxRetryAfterMs: c
		}) ?? m : m;
		await n(Math.min(s, a), { signal: l }), z(l), m = Math.min(h, Math.max(1, m * 2));
	}
	for (;;) {
		if (z(l), r() - p >= g) throw L(o("Video generation is still running. Return later to resume checking it."), {
			code: "VIDEO_CLIENT_TIMEOUT",
			terminal: !1,
			taskId: f
		});
		let e;
		try {
			e = await t(`/api/videos/status?task=${encodeURIComponent(f)}`, {
				method: "GET",
				credentials: "same-origin",
				headers: { accept: "application/json" },
				signal: l
			});
		} catch {
			z(l), u({
				status: "retrying",
				taskId: f,
				credits: _
			}), await v(new Response(null), !1);
			continue;
		}
		let n = oe(e);
		n && (_ = n);
		let i = await se(e), a = I.has(e.status);
		if (!e.ok || !i?.success) {
			if (a && !i?.task) {
				u({
					status: "retrying",
					taskId: f,
					credits: _
				}), await v(e, !0);
				continue;
			}
			throw i?.task?.id && V(i, f), H(e, i, n);
		}
		V(i, f);
		let s = String(i.task.status || "");
		if (s === "succeeded") return {
			taskId: f,
			status: s,
			videoUrl: ce(i.task.resultUrl),
			..._ ? { credits: _ } : {}
		};
		if (ie.has(s)) throw L(o("Video generation failed. Your credits were refunded."), {
			code: s === "expired" ? "VIDEO_TASK_EXPIRED" : "VIDEO_GENERATION_FAILED",
			taskStatus: s,
			terminal: !0,
			..._ ? { credits: _ } : {}
		});
		if (s !== "queued" && s !== "running" && s !== "submitting") throw L(o("Video service returned an invalid task status."), {
			code: "INVALID_VIDEO_RESPONSE",
			terminal: !1
		});
		let c = i.retriable === !0;
		u({
			status: c ? "retrying" : s,
			taskStatus: s,
			taskId: f,
			...typeof i.task.progress == "number" && Number.isFinite(i.task.progress) ? { progress: i.task.progress } : {},
			credits: _
		}), await v(e, c);
	}
}
async function fe({ prompt: e, paidOnly: t = !1, guest: n = !0, optimizePrompt: r, inputMode: i, onPromptOptimization: a = () => {}, duration: s = 5, resolution: c = "768p", aspectRatio: l = "16:9", referenceFiles: f = [], prepareReferenceImpl: m = S, onUpload: h = () => {}, fetchImpl: g = globalThis.fetch, signal: _, onTask: v = () => {}, onStatus: y = () => {}, ...b } = {}) {
	z(_);
	let x = [], C = [], w = (n ? 10 : 5) * 1024 * 1024;
	if (ae(f, { maxBytes: w }), i !== void 0 && !(n ? u : d)(i, f.length)) throw L("Choose up to 5 reference images, or a first frame with an optional last frame.");
	let T = i === "reference" ? p(e, f.length) : e, ee = n ? T : T.replace(/<Picture (\d+)>/g, "Image $1");
	for (let [e, t] of f.entries()) {
		if (![
			"image/png",
			"image/jpeg",
			"image/webp"
		].includes(t.type) || !t.size || t.size > 10485760) throw L(o("Choose PNG, JPEG or WebP images, up to 10 MB each."));
		h({
			index: e + 1,
			total: f.length
		});
		let n = await m(t, {
			aspectRatio: l,
			signal: _
		});
		if (z(_), n.size > w) throw L(`Prepared image exceeds ${w / 1024 / 1024} MB. Please use a smaller image.`);
		if (i !== void 0 || f.length === 1) {
			C.push(n);
			continue;
		}
		let r = await P("/api/videos/references", {
			method: "POST",
			credentials: "same-origin",
			headers: {
				...await te(),
				"content-type": n.type,
				accept: "application/json"
			},
			body: n,
			signal: _
		}, g, void 0, (e) => y({ status: e })), a = await se(r);
		if (!r.ok || !a?.success) throw H(r, a);
		if (!F.test(a.id)) throw L(o("Reference upload returned an invalid response."));
		x.push(a.id);
	}
	let E = JSON.stringify({
		prompt: String(ee || "").trim(),
		duration: Number(s),
		resolution: c,
		aspectRatio: String(l || "16:9"),
		...typeof r == "boolean" ? { optimizePrompt: r } : {},
		...i === void 0 ? {} : { inputMode: i },
		...x.length ? { referenceImageIds: x } : {}
	}), D = E;
	C.length && (D = new FormData(), D.append("payload", E), C.forEach((e, t) => D.append("reference", e, `reference-${t + 1}`)));
	let O = await P("/api/videos/generate", {
		method: "POST",
		credentials: "same-origin",
		headers: {
			...await te(),
			accept: "application/json",
			"x-seedance-credit-source": t ? "paid" : n ? "trial" : "video",
			...C.length ? {} : { "content-type": "application/json" }
		},
		body: D,
		signal: _
	}, g, void 0, (e) => y({ status: e })), ne = oe(O), k = await se(O);
	if (!O.ok || !k?.success) throw H(O, k, ne);
	let A = V(k), j = O.headers.get("x-seedance-prompt-optimization");
	return a(j, j === "optimized" && k.promptOptimization?.status === "optimized" && typeof k.promptOptimization.prompt == "string" && k.promptOptimization.prompt.length <= 6e3 ? k.promptOptimization.prompt : void 0), v(A), y({
		status: String(k.task.status || "queued"),
		taskId: A,
		credits: ne
	}), de({
		...b,
		taskId: A,
		fetchImpl: g,
		signal: _,
		onStatus: y,
		initialCredits: ne
	});
}
//#endregion
//#region app/video-frame-inputs.mjs
function pe({ before: e, zh: t = !1, onChange: n = () => {}, onError: r = () => {} }) {
	let i = (e, n) => t ? n : e;
	if (!document.getElementById("guest-video-frame-style")) {
		let e = document.createElement("style");
		e.id = "guest-video-frame-style", e.textContent = ".guest-video-frames[hidden]{display:none!important}.guest-video-frames{margin:18px 0}.guest-video-frame-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.guest-video-frame-slot{min-width:0;padding:14px;border:1px solid #294452;border-radius:18px;background:#101820}.guest-video-frame-slot strong{display:block;color:#eef6fc;font:600 14px/1.5 sans-serif;margin-bottom:10px}.guest-video-frame-slot button{cursor:pointer;color:#83dfd9;background:transparent;border:1px dashed #315460;border-radius:12px;width:100%;min-height:90px;padding:12px;font:500 14px/1.4 sans-serif}.guest-video-frame-slot button:focus-visible{outline:2px solid #77ded5;outline-offset:3px}.guest-video-frame-slot button:disabled{cursor:default;opacity:.55}.guest-video-frame-slot img{display:block;width:100%;height:125px;object-fit:contain;margin-bottom:8px}.guest-video-frame-slot [data-frame-remove]{min-height:32px;padding:5px;border:0;color:#b5c4ce}.guest-video-frames p{color:#9fb2bf;font:400 13px/1.5 sans-serif;margin:10px 0 0}", document.head.append(e);
	}
	let a = document.createElement("section");
	a.className = "guest-video-frames", a.hidden = !0;
	let o = document.createElement("div");
	o.className = "guest-video-frame-grid", a.append(o);
	let s = document.createElement("p");
	s.textContent = i("First frame required. Last frame optional. PNG, JPEG or WebP · max 10 MB each.", "首帧必选，尾帧可选。PNG、JPEG 或 WebP · 每张最大 10 MB。"), a.append(s), e.before(a);
	let c = !1, l = 0, u = 10485760, d = [null, null], f = [null, null], p = [0, 1].map((e) => {
		let t = document.createElement("div");
		t.className = "guest-video-frame-slot";
		let n = document.createElement("strong");
		n.textContent = e ? i("Last frame · Optional", "尾帧 · 可选") : i("First frame · Required", "首帧 · 必选");
		let r = document.createElement("button");
		r.type = "button", r.dataset.frameChoose = e ? "last" : "first";
		let a = document.createElement("input");
		a.type = "file", a.accept = "image/png,image/jpeg,image/webp", a.hidden = !0, a.dataset.frameFile = e ? "last" : "first", a.setAttribute("aria-label", n.textContent);
		let s = document.createElement("button");
		return s.type = "button", s.dataset.frameRemove = e ? "last" : "first", s.textContent = i("Remove", "移除"), s.hidden = !0, r.onclick = () => {
			l = e, a.click();
		}, a.onchange = () => {
			a.files?.[0] && h(e, a.files[0]), a.value = "";
		}, s.onclick = () => h(e, null), r.ondragover = (e) => {
			c || e.preventDefault();
		}, r.ondrop = (t) => {
			t.preventDefault(), !c && t.dataTransfer?.files[0] && h(e, t.dataTransfer.files[0]);
		}, t.append(n, a, r, s), o.append(t), {
			button: r,
			input: a,
			remove: s
		};
	});
	function m() {
		p.forEach(({ button: e, input: t, remove: n }, r) => {
			if (e.replaceChildren(), d[r]) {
				let t = document.createElement("img");
				t.src = f[r], t.alt = r ? i("Last frame preview", "尾帧预览") : i("First frame preview", "首帧预览"), e.append(t);
			}
			e.append(document.createTextNode(d[r] ? i("Change image", "更换图片") : i("＋ Upload image", "＋ 上传图片"))), e.disabled = t.disabled = n.disabled = c, n.hidden = !d[r];
		});
	}
	function h(e, t) {
		if (c) return !1;
		try {
			t && ae([t], { maxBytes: u });
		} catch (e) {
			return r(e.message), !1;
		}
		return f[e] && URL.revokeObjectURL(f[e]), d[e] = t, f[e] = t ? URL.createObjectURL(t) : null, m(), n(), !0;
	}
	return m(), {
		root: a,
		get valid() {
			return !!d[0];
		},
		get files() {
			return d[0] ? d.filter(Boolean) : [];
		},
		update({ visible: e, disabled: t = !1, maxBytes: n = u }) {
			u = n, s.textContent = i(`First frame required. Last frame optional. PNG, JPEG or WebP · max ${n / 1024 / 1024} MB each.`, `首帧必选，尾帧可选。PNG、JPEG 或 WebP · 每张最大 ${n / 1024 / 1024} MB。`), a.hidden = !e, c = t, p.forEach(({ button: e, input: t, remove: n }) => {
				e.disabled = t.disabled = n.disabled = c;
			});
		},
		setFiles(e) {
			h(0, e[0] || null), h(1, e[1] || null);
		},
		paste(e) {
			return !e.length || c ? !1 : h(d[0] ? d[1] ? l : 1 : 0, e[0]);
		},
		destroy() {
			f.forEach((e) => {
				e && URL.revokeObjectURL(e);
			}), a.remove();
		}
	};
}
//#endregion
//#region app/seedance-video-examples.mjs
var me = [
	{
		id: "front-row-confidence",
		title: ["Front-row confidence", "前排焦点"],
		style: "CINEMATIC",
		prompt: "A 10-second photorealistic fashion-event video, 16:9, one continuous shot in bright natural daylight. An adult woman with long, loose dark hair sits cross-legged in a cream upholstered armchair with polished metal armrests. She wears an elegant black halter-neck, wide-leg jumpsuit and a delicate gold bracelet. Oversized black sunglasses rest on her head. A large, softly defocused crowd behind a dark waist-high barrier applauds, raises phones and cameras, and reacts enthusiastically. A broad concrete grandstand fills the upper background.\n0–1.2s: Eye-level, centered medium shot. She rests both forearms on the chair, looks directly into the lens and makes a subtle, confident head movement. Keep her expression relaxed and self-assured; a light breeze moves a few strands of hair.\n1.2–3.4s: She raises her right hand, grips the upper corner of the sunglasses, and smoothly slides them from the top of her head onto her face. Track the fingers and glasses naturally without changing their shape. Her other arm stays relaxed on the armrest.\n3.4–5.2s: Still holding the frame, she lowers the sunglasses slightly down her nose, tilts her head and looks over the lenses at the camera with a restrained, playful smile. Maintain sharp eyes and natural skin texture while the audience continues moving softly behind her.\n5.2–6.7s: She takes the sunglasses off and leans toward the camera. Her face briefly fills more of the frame; her hair swings forward with the motion. Keep the lens perspective natural, with no sudden cut or facial distortion.\n6.7–10s: She rises smoothly from the chair. The camera rapidly but steadily dollies backward to reveal her full outfit, several matching cream chairs and the cheering audience. She shifts her weight, sways her shoulders and takes a small, poised step, ending in a relaxed standing pose.\nLook: premium live-action fashion footage, warm neutral skin tones, realistic black fabric folds, soft background bokeh and coherent sunlit shadows. Preserve the same face, outfit, chair and crowd throughout. Natural hands, stable sunglasses, continuous movement; no cuts, captions or added graphics.",
		promptZh: "10 秒写实时尚活动视频，16:9 横构图，明亮自然日光，全程一个连续镜头。成年女性留着自然披散的深色长发，身穿黑色挂脖阔腿连体裤，手腕佩戴细金色手链，交叠双腿坐在米白色软包扶手椅中，扶手为抛光金属。宽大的黑色墨镜架在头顶。身后深色半高隔挡外是热情鼓掌、举起手机和相机的观众，上方可见宽阔的混凝土看台；背景适度虚化，人物保持清晰。\n0–1.2 秒：平视、居中的中景。她双臂自然搭在扶手上，直视镜头，轻微转头，表情从容、自信；微风带动几缕头发。\n1.2–3.4 秒：她抬起右手，指尖捏住墨镜上角，将墨镜从头顶顺势滑到眼前戴上。镜框形状保持稳定，手指动作连贯；另一只手仍放松地搭在扶手上。\n3.4–5.2 秒：保持捏着镜框，将墨镜略微下移至鼻梁，轻轻偏头，从镜片上方看向镜头，露出克制、俏皮的微笑。保持眼睛清晰、肤质真实，后排观众持续自然地鼓掌。\n5.2–6.7 秒：取下墨镜并向镜头前倾，脸部逐渐占据更大画幅，长发随动作轻摆。镜头透视自然，不切镜，不拉伸五官。\n6.7–10 秒：她从座椅中流畅起身，摄影机同时快速、平稳地向后移动，由近景拉开至全身，露出黑色阔腿裤、多张同款米白座椅及身后的观众。她轻轻转移重心、摆动肩部、迈出一小步，以自然自信的站姿收尾。\n画面要求：高质感真人时尚短片，暖中性色调，自然皮肤纹理，黑色布料褶皱清晰，日照阴影连贯。全程保持面孔、服装、座椅和观众空间一致；手指与墨镜结构稳定，动作有真实惯性，不加入字幕或额外图形。",
		src: "/assets/seedance25-samples/front-row-confidence.mp4",
		poster: "/assets/seedance25-samples/front-row-confidence.webp",
		durationSeconds: 10,
		sourceType: "user-provided",
		publisher: "User-provided video",
		promptReconstructed: !0,
		sourceUrl: "",
		originalUrl: "",
		trialPrompt: "A 5-second photorealistic fashion-event video, 16:9, one continuous eye-level shot in bright natural daylight. An adult woman with long, loose dark hair sits cross-legged in a cream upholstered armchair with polished metal armrests. She wears an elegant black halter-neck, wide-leg jumpsuit and a delicate gold bracelet. Oversized black sunglasses rest on her head. Behind a dark waist-high barrier, a large crowd applauds and raises phones and cameras. A concrete grandstand fills the upper background. Keep the woman sharp and the audience softly defocused.\n0–1.2s: Centered medium shot. Her forearms rest naturally on the chair. She looks directly into the lens with a calm, confident expression, making a small head movement as a light breeze stirs her hair.\n1.2–3.3s: She raises her right hand, grips the upper corner of the sunglasses and smoothly slides them from the top of her head onto her face. Her other arm stays relaxed on the armrest. Keep her fingers and the glasses structurally stable.\n3.3–5s: Still holding the frame, she lowers the glasses slightly down her nose, tilts her head and looks over the lenses toward the camera with a restrained, playful smile. Finish on this seated look, with subtle natural breathing and background applause gestures.\nUse a steady camera with only a subtle forward drift, warm neutral skin tones, natural skin texture, realistic black fabric folds and coherent daylight shadows. Maintain the same face, outfit, chair and crowd. The whole clip stays seated: no removing the glasses, standing up, walking, dancing or pullback to a full-body view. No cuts, captions or added graphics.",
		trialPromptZh: "5 秒写实时尚活动视频，16:9 横构图，明亮自然日光，全程平视中景、一镜到底。成年女性留着自然披散的深色长发，身穿黑色挂脖阔腿连体裤，佩戴细金色手链，交叠双腿坐在米白色软包扶手椅中，扶手为抛光金属，宽大黑色墨镜架在头顶。身后深色半高隔挡外是鼓掌、举起手机和相机的观众，上方可见混凝土看台；人物清晰，背景适度虚化。\n0–1.2 秒：居中的中景，她双臂自然搭在扶手上，直视镜头，轻微转头，表情平静、自信，微风带动几缕头发。\n1.2–3.3 秒：抬起右手，指尖捏住墨镜上角，将墨镜从头顶顺势滑到眼前戴上。另一只手放松地留在扶手上，手指与镜框形状保持稳定，动作连贯。\n3.3–5 秒：保持捏着镜框，将墨镜略微下移至鼻梁，轻轻偏头，从镜片上方看向镜头，露出克制、俏皮的微笑。以这个坐姿眼神收尾，保留自然呼吸和背景观众的鼓掌动作。\n镜头稳定，仅有轻微向前移动；暖中性色调，自然肤质、真实布料褶皱、连贯日照阴影。人物、服装、座椅和空间保持一致。整个片段保持坐姿，不取下墨镜、不起身、不走动、不跳舞、不拉远到全身。不切镜，不加字幕或额外图形。"
	},
	{
		id: "fire-and-shadow-duel",
		title: ["Fire and shadow", "烈焰与暗影"],
		style: "ANIMATION",
		prompt: "A 10-second high-energy 2D anime fight, 16:9 widescreen, with crisp hand-drawn linework, detailed cel shading and fluid action animation. Two young adult male fighters battle on a vast, dark, cracked stone platform beneath a smoky gray sky with a muted pink horizon. Fighter A has spiky orange hair, a loose ivory hooded jacket over black clothing, dark trousers and boots; bright orange-gold fire wraps around his fist. Fighter B has spiky dark hair with burgundy highlights, a torn black outer layer over a pale shirt and dark trousers; black ink-like energy ribbons with vivid violet cores stream from his body. Keep both designs consistent.\n0–1.2s: Low, wide side view as both fighters sprint toward each other and trade a close-range strike. Their feet kick up pale dust across the tiles. Orange flame arcs sweep from the left, meeting black-and-purple energy from the right; sparks burst between them. Use strong directional motion and readable silhouettes.\n1.2–2.6s: Rapid close-up cuts: orange-haired fighter leaning forward with a determined grin and fire illuminating his sleeve; then an oblique close-up of the dark-haired fighter, jaw clenched and eyes focused, with his opponent and burning fist still readable behind him. Track alongside their motion.\n2.6–4.3s: Return to a dynamic side view. The orange-haired fighter swings a broad, blazing punch; his opponent ducks low and rushes past, one hand skimming near the stone floor. Long orange fire trails and jagged black-violet ribbons describe their opposing paths. Cloth, hair, dust and fragments follow the momentum.\n4.3–6.7s: A fast rising, rotating camera follows their clash upward. Briefly look down over sweeping energy arcs, then track the two fighters crossing in midair. Use foreshortening, speed streaks, sharp silhouette changes and a few deliberate motion-smear frames; keep their positions intelligible.\n6.7–8.8s: The orange-haired fighter launches toward the lens, blazing fist leading. Pull backward rapidly with radial speed lines, then reveal his low dash over the stone platform and a thin dust wake.\n8.8–10s: Build into a final collision: a short high-contrast black-and-white impact flash and explosive radial strokes, followed by the fighters converging amid orange sparks and violet-black energy.\nUse punchy cuts and forceful camera moves, not a continuous take. Keep impacts non-graphic. No subtitles or added graphic overlays.",
		promptZh: "10 秒高强度二维动漫战斗短片，16:9 横构图，清晰手绘线稿、细致赛璐珞阴影、流畅且富有力量感的动作。场景为广阔、暗色、带裂缝的石砖平台，上方是灰暗烟云，地平线泛着低饱和粉灰色。两名成年男性角色对战：角色 A 为橙色刺猬短发，穿宽松米白色连帽外套、黑色内搭、深色长裤与靴子，拳头包裹明亮的橙金火焰；角色 B 为带酒红高光的深色刺猬短发，穿破损黑色外套、浅色内搭与深色长裤，周身拖曳墨迹般的黑色能量带，内部闪着鲜明紫光。角色外形全程一致。\n0–1.2 秒：低机位侧面广角，两人疾冲接近并近身交锋，踏地掀起浅色尘雾。左侧橙色火焰弧与右侧黑紫能量相撞，中央迸出火花，运动方向明确，人物剪影清楚。\n1.2–2.6 秒：快速切入角色特写。先拍橙发角色前倾、目光坚定、略带笑意，火光照亮拳头与衣袖；再切深发角色侧前方特写，他咬紧牙关，目光锁定对手，后方仍能看到橙发角色及燃烧的拳头。摄影机贴着人物横向运动。\n2.6–4.3 秒：切回动态侧面镜头。橙发角色挥出大幅度火焰拳，另一人压低重心闪避并掠过，手掌贴近石面，身后拖出锯齿状黑紫能量。火焰、衣摆、头发、尘埃与细碎石屑均沿真实运动方向延展。\n4.3–6.7 秒：摄影机快速上升并旋转，短暂俯视两股能量形成的弧线，再跟随两人在空中交错。运用强透视、速度线、少量有意设计的动作拖影帧，保持双方空间关系可读，不让角色凭空变形。\n6.7–8.8 秒：橙发角色举着燃烧的拳头朝镜头突进，镜头高速后退，周边出现放射状速度线，随后展示其贴近石砖平台的低姿态冲刺，脚后拖出细长尘尾。\n8.8–10 秒：动作推向碰撞高潮，以短促黑白高反差冲击帧、向外放射的笔触强调撞击，再回到橙色火花与黑紫能量交汇的双方身影。\n整体强调紧凑剪辑、有力度的镜头运动、清楚的动作衔接与一致的角色设计；使用多镜头，不做一镜到底。不表现血腥细节，不加入字幕或额外界面图形。",
		src: "/assets/seedance25-samples/fire-and-shadow-duel.mp4",
		poster: "/assets/seedance25-samples/fire-and-shadow-duel.webp",
		durationSeconds: 10,
		sourceType: "user-provided",
		publisher: "User-provided video",
		promptReconstructed: !0,
		sourceUrl: "",
		originalUrl: "",
		trialPrompt: "A 5-second high-energy 2D anime fight, 16:9, crisp hand-drawn linework, detailed cel shading and fluid close-range combat. Two young adult male fighters face off on a vast, dark, cracked stone platform under smoky gray clouds and a muted pink horizon. Fighter A has spiky orange hair, a loose ivory hooded jacket over black clothing, dark trousers and boots; orange-gold flames wrap around his fist. Fighter B has spiky dark hair with burgundy highlights, a torn black outer layer over a pale shirt and dark trousers; black ink-like energy ribbons with vivid violet cores trail from him. Preserve both character designs.\n0–1.2s: Low, wide side view. Both sprint toward each other and exchange a close-range strike. Their feet kick up pale dust. An orange flame arc meets black-purple energy, scattering sparks between clearly readable silhouettes.\n1.2–2.5s: Two quick tracking close-ups: the orange-haired fighter leans forward with a determined grin, fire lighting his sleeve; then the dark-haired fighter clenches his jaw and focuses on his opponent, whose burning fist remains visible behind him. Preserve the established action direction.\n2.5–4.3s: Return to a dynamic side view. The orange-haired fighter swings a broad blazing punch. His opponent ducks low and darts past, one hand close to the tiles. Orange fire trails and jagged black-violet ribbons show the opposing trajectories; hair, clothing and dust follow their momentum.\n4.3–5s: Follow through on that same exchange with a short rising camera move. Let the fire and shadow trails sweep across the frame as the fighters pass one another; end before another attack begins.\nUse forceful but readable cuts, sharp silhouettes, restrained motion-smear frames and consistent anatomy. Keep this to the opening exchange: no extended aerial fight, charge toward the lens, finishing collision or black-and-white impact finale. Non-graphic action; no subtitles or added graphic overlays.",
		trialPromptZh: "5 秒高强度二维动漫近身战斗，16:9 横构图，清晰手绘线稿、细致赛璐珞阴影、流畅有力的动作。场景为广阔、暗色、带裂缝的石砖平台，天空是灰暗烟云，地平线为低饱和粉灰色。两名成年男性对战：角色 A 为橙色刺猬短发，穿宽松米白色连帽外套、黑色内搭、深色长裤与靴子，拳头包裹橙金火焰；角色 B 为带酒红高光的深色刺猬短发，穿破损黑色外套、浅色内搭与深色长裤，周身拖曳内部闪着紫光的墨迹状黑色能量带。角色造型保持一致。\n0–1.2 秒：低机位侧面广角，两人疾冲接近并近身交锋，脚步扬起浅色尘雾。橙色火焰弧与黑紫能量相撞，中央迸出火花，运动方向和人物剪影清楚。\n1.2–2.5 秒：快速切入两个跟拍特写。先拍橙发角色前倾、目光坚定、略带笑意，火光照亮衣袖；再拍深发角色咬紧牙关、锁定对手，背景仍可辨认燃烧的拳头。延续前一镜头的交锋方向。\n2.5–4.3 秒：切回动态侧面。橙发角色挥出大幅火焰拳，对手压低重心闪避、贴近石面掠过。橙色火焰与锯齿状黑紫能量清楚勾勒相反轨迹，衣摆、头发和尘埃跟随动作惯性。\n4.3–5 秒：镜头短暂上升，跟完这一次交错动作，让火焰与暗影尾迹扫过画面；在下一轮攻击开始前结束。\n保持剪辑有力、动作可读、人物结构和空间关系稳定，可使用少量有意设计的动作拖影帧。只表现开场交锋，不加入持续空中缠斗、朝镜头突进、最终碰撞或黑白爆发收尾。不表现血腥细节，不加字幕或额外界面图形。"
	},
	{
		id: "backstage",
		title: ["Behind the curtain", "幕后光影"],
		style: "CINEMATIC",
		prompt: "A singer turns from her dressing-room mirror toward the stage. Follow her in one smooth camera move through warm theatrical light, with realistic fabric and natural expressions.",
		src: "/assets/seedance25-samples/backstage.mp4",
		poster: "/assets/seedance25-samples/backstage.webp",
		sourceUrl: "https://seed.bytedance.com/en/blog/one-take-creation-flexible-referencing-introducing-seedance-2-5",
		originalUrl: "https://lf3-static.bytednsdoc.com/obj/eden-cn/lapzild-tss/ljhwZthlaukjlkulzlp/user-upload/4xfa4ms8egv8p.mp4"
	},
	{
		id: "clockwork",
		title: ["Clockwork worlds", "机械幻想之旅"],
		style: "CINEMATIC",
		prompt: "Follow a tiny brass flying machine through interlocking clockwork gears and a canyon of antique books. Smooth forward camera movement, warm golden light, intricate miniature details and cinematic depth of field.",
		src: "/assets/seedance25-samples/clockwork.mp4",
		poster: "/assets/seedance25-samples/clockwork.webp",
		sourceUrl: "https://github.com/Evolink-AI/awesome-seedance-2.5-guides",
		originalUrl: "https://ark-common-storage-prod-cn-beijing.tos-cn-beijing.volces.com/presets/experience/gen_video/model-promotion/seedance-2-5/firstScreen/group2/2.mp4"
	},
	{
		id: "desert-museum",
		title: ["Museum above the dunes", "沙丘上的艺术馆"],
		style: "STORYTELLING",
		prompt: "A lone visitor walks through a sunlit desert art museum. Translucent silk drifts beside a floating sculpture as the camera slowly reveals golden dunes beyond the open gallery. Soft architectural light and calm, natural movement.",
		src: "/assets/seedance25-samples/desert-museum.mp4",
		poster: "/assets/seedance25-samples/desert-museum.webp",
		previewRatio: "1 / 1",
		sourceUrl: "https://github.com/Evolink-AI/awesome-seedance-2.5-guides",
		originalUrl: "https://ark-common-storage-prod-cn-beijing.tos-cn-beijing.volces.com/presets/experience/gen_video/model-promotion/seedance-2-5/ugc/1-1/11-2.mp4"
	},
	{
		id: "orchestra",
		title: ["A night at the concert hall", "金色音乐厅"],
		style: "MUSIC",
		prompt: "A sweeping camera move reveals a grand concert hall and orchestra under warm golden lighting. Musicians move naturally while the camera settles into an intimate stage view.",
		src: "/assets/seedance25-samples/orchestra.mp4",
		poster: "/assets/seedance25-samples/orchestra.webp",
		sourceUrl: "https://seed.bytedance.com/en/blog/one-take-creation-flexible-referencing-introducing-seedance-2-5",
		originalUrl: "https://lf3-static.bytednsdoc.com/obj/eden-cn/lapzild-tss/ljhwZthlaukjlkulzlp/user-upload/4xfa4ms8au6q0.mp4"
	},
	{
		id: "chase",
		title: ["A story in motion", "流动的叙事"],
		style: "CINEMATIC",
		prompt: "Inside a moving subway carriage, a passenger notices a football rolling past. Track the ball with a low camera, then reveal a curious reaction in soft natural light.",
		src: "/assets/seedance25-samples/chase.mp4",
		poster: "/assets/seedance25-samples/chase.webp",
		sourceUrl: "https://seed.bytedance.com/en/blog/one-take-creation-flexible-referencing-introducing-seedance-2-5",
		originalUrl: "https://lf3-static.bytednsdoc.com/obj/eden-cn/lapzild-tss/ljhwZthlaukjlkulzlp/user-upload/4xfa4ms8athfv.mp4"
	},
	{
		id: "stage",
		title: ["Into the spotlight", "走进聚光灯"],
		style: "PERFORMANCE",
		prompt: "A singer steps from backstage into colorful spotlights. A steady tracking shot follows her confident movement as the stage opens up, with realistic lighting and expressive performance.",
		src: "/assets/seedance25-samples/stage.mp4",
		poster: "/assets/seedance25-samples/stage.webp",
		sourceUrl: "https://seed.bytedance.com/en/blog/one-take-creation-flexible-referencing-introducing-seedance-2-5",
		originalUrl: "https://lf3-static.bytednsdoc.com/obj/eden-cn/lapzild-tss/ljhwZthlaukjlkulzlp/user-upload/4xfa4ms8egv8p.mp4"
	}
];
function U(e) {
	let t = Number(e);
	if (!Number.isSafeInteger(t) || t < 0 || !Number.isSafeInteger(t * 10)) throw RangeError("Invalid credit amount.");
	return t * 10;
}
function he(e, t = "en-US") {
	return U(e).toLocaleString(t);
}
//#endregion
//#region assets/credit-packs.mjs
var ge = Object.freeze([
	Object.freeze({
		id: "starter",
		name: "Starter",
		amount: 999,
		originalAmount: 1998,
		credits: 700,
		bonusCredits: 0,
		videoCount: 140,
		popular: !1,
		bestValue: !1
	}),
	Object.freeze({
		id: "creator",
		name: "Creator",
		amount: 1999,
		originalAmount: 3998,
		credits: 1600,
		bonusCredits: 150,
		videoCount: 320,
		popular: !0,
		bestValue: !1
	}),
	Object.freeze({
		id: "studio",
		name: "Studio",
		amount: 4999,
		originalAmount: 9998,
		credits: 4500,
		bonusCredits: 850,
		videoCount: 900,
		popular: !1,
		bestValue: !0
	})
]), _e = "creator";
Object.freeze([
	{
		amount: 499,
		credits: 500
	},
	{
		amount: 999,
		credits: 1100
	},
	{
		amount: 1190,
		credits: 1100
	},
	{
		amount: 2490,
		credits: 3e3
	},
	{
		amount: 4990,
		credits: 6500
	},
	{
		amount: 1999,
		credits: 1450
	},
	{
		amount: 4999,
		credits: 3650
	}
].map((e) => Object.freeze(e)));
function ve(e) {
	return {
		price: (e.amount / 100).toFixed(2),
		originalPrice: (e.originalAmount / 100).toFixed(2),
		unitPrice: (e.amount / 100 / e.credits).toFixed(3),
		videoPrice: (e.amount / 100 / e.videoCount).toFixed(4),
		videoSeconds: e.credits,
		minutes: (e.credits / 60).toFixed(1),
		clips: e.videoCount,
		tenSecondClips: e.credits / 10
	};
}
//#endregion
//#region app/studio-handoff.mjs
var W = "seedance:h3:handoff", ye = "seedance:minimax-h3:active-task", G = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
async function be(e, t, n) {
	let r = await new Promise((e, t) => {
		let n = indexedDB.open("seedance-studio-handoff", 1);
		n.onupgradeneeded = () => n.result.createObjectStore("references"), n.onsuccess = () => e(n.result), n.onerror = () => t(n.error), n.onblocked = () => t(/* @__PURE__ */ Error("Reference transfer is busy. Please try again."));
	});
	try {
		return await new Promise((i, a) => {
			let o = r.transaction("references", e === "get" ? "readonly" : "readwrite"), s = o.objectStore("references"), c = e === "get" ? s.get(t) : e === "put" ? s.put(n, t) : s.delete(t);
			o.oncomplete = () => i(c.result), o.onerror = o.onabort = () => a(o.error || /* @__PURE__ */ Error("Reference transfer failed."));
		});
	} finally {
		r.close();
	}
}
async function xe(e, { storage: t = sessionStorage, putFile: n = (e, t) => be("put", e, t), deleteFile: r = (e) => be("delete", e) } = {}) {
	let i;
	try {
		i = JSON.parse(t.getItem(W) || "null");
	} catch {}
	let a = e.files === void 0 ? e.file ? [e.file] : [] : e.files;
	ae(a);
	let o = a.map(() => crypto.randomUUID()), s = [];
	try {
		for (let [e, t] of a.entries()) s.push(o[e]), await n(o[e], t);
	} catch (e) {
		throw await Promise.allSettled(s.map((e) => r(e))), e;
	}
	let c = o[0] ?? null, l = {
		...typeof e.optimizePrompt == "boolean" ? { optimizePrompt: e.optimizePrompt } : {},
		createdAt: Date.now(),
		prompt: String(e.prompt || "").slice(0, 2500),
		duration: Number.isInteger(Number(e.duration)) && Number(e.duration) >= 4 && Number(e.duration) <= 15 ? Number(e.duration) : 5,
		resolution: e.resolution === "1080p" ? "1080p" : "768p",
		aspectRatio: [
			"16:9",
			"9:16",
			"1:1"
		].includes(e.aspectRatio) ? e.aspectRatio : "16:9",
		mode: ["reference", "frames"].includes(e.mode) ? e.mode : "text",
		referenceKey: c,
		referenceKeys: o,
		taskId: G.test(e.taskId || "") ? e.taskId : ""
	};
	try {
		t.setItem(W, JSON.stringify(l));
	} catch (e) {
		throw await Promise.allSettled(o.map((e) => r(e))), e;
	}
	let u = new Set([...Array.isArray(i?.referenceKeys) ? i.referenceKeys : [], i?.referenceKey].filter((e) => G.test(e || "")));
	return await Promise.allSettled([...u].map((e) => r(e))), l;
}
async function Se({ storage: e = sessionStorage, consume: t = !0, maxAgeMs: n = 36e5, getFile: r = (e) => be("get", e), deleteFile: i = (e) => be("delete", e) } = {}) {
	let a;
	try {
		a = JSON.parse(e.getItem(W) || "null");
	} catch {
		return e.removeItem(W), null;
	}
	let o = Array.isArray(a?.referenceKeys) ? a.referenceKeys : a?.referenceKey ? [a.referenceKey] : [];
	if (!a || !Number.isFinite(a.createdAt) || Date.now() - a.createdAt > Math.min(864e5, Math.max(0, n)) || ![
		"16:9",
		"9:16",
		"1:1"
	].includes(a.aspectRatio) || !(Number.isInteger(a.duration) && a.duration >= 4 && a.duration <= 15) || typeof a.prompt != "string" || a.prompt.length > 2500 || a.resolution !== void 0 && !["768p", "1080p"].includes(a.resolution) || a.taskId && !G.test(a.taskId) || a.referenceKeys !== void 0 && !Array.isArray(a.referenceKeys) || o.length > 9 || new Set(o).size !== o.length || o.some((e) => !G.test(e))) return e.removeItem(W), null;
	let s = [];
	for (let [e, t] of o.entries()) {
		let n = await r(t);
		if (!(n instanceof Blob) || ![
			"image/png",
			"image/jpeg",
			"image/webp"
		].includes(n.type) || !n.size || n.size > 10485760) throw Error("The reference image could not be restored. Please choose it again.");
		n instanceof File || (n = new File([n], `reference-image-${e + 1}`, { type: n.type })), s.push(n);
	}
	return t && (e.removeItem(W), await Promise.allSettled(o.map((e) => i(e)))), {
		...a,
		resolution: a.resolution ?? "768p",
		files: s,
		file: s[0] ?? null
	};
}
//#endregion
//#region assets/credit-pack-cards.mjs
function Ce(e, t = "en") {
	let n = he(e.credits), r = ve(e).price;
	return t === "zh" ? {
		label: "购买积分",
		ariaLabel: `购买积分 — ${e.name}：${n} 积分 · US$${r}`
	} : {
		label: "Buy credits",
		ariaLabel: `Buy credits — ${e.name}: ${n} credits · US$${r}`
	};
}
function we(e, t = "en", { purchaseButton: n = !1, detailsOnly: r = !1 } = {}) {
	let i = (e, n) => t === "zh" ? n : e, a = ve(e), o = ge.indexOf(e), s = `<div class="credit-tier-heading"><h2>${e.name}</h2>${e.id === "creator" ? `<span class="credit-tier-tag">${i("Recommended", "推荐")}</span>` : ""}</div>
 <div class="credit-tier-pricing"><strong><span class="credit-tier-currency">US$</span>${a.price}</strong><span>${i("One-time purchase", "一次性购买")}</span></div>
 <p class="credit-tier-credits"><strong>${he(e.credits)}</strong><span>${i("credits", "积分")}</span></p>
 <p class="credit-tier-output">${i(`About ${e.videoCount} videos at 5s · 768P`, `约 ${e.videoCount} 条 5 秒视频 · 768P`)}</p>`;
	if (r) return s;
	let c = Ce(e, t), l = n ? `<button type="button" class="credit-tier-buy" data-credit-pack-buy data-pack-id="${e.id}" aria-label="${c.ariaLabel}">${c.label}</button>` : `<a class="credit-tier-buy" href="${t === "zh" ? "/zh" : ""}/checkout?pack=${e.id}&amp;purchase=1" data-credit-pack-buy data-pack-id="${e.id}" aria-label="${c.ariaLabel}" target="_blank" rel="noopener noreferrer">${c.label}</a>`;
	return `<article class="credit-tier credit-tier-${o}" data-credit-pack-card data-pack-id="${e.id}">${s}${l}</article>`;
}
function Te(e, t = "en", n = {}) {
	return we(e, t, n);
}
function Ee(e = "en") {
	return e === "zh" ? "视频数量按 5 秒、768P 估算。积分消耗随时长和分辨率变化，生成前会显示具体费用。" : "Video estimates use 5-second videos at 768P. Credit usage varies by duration and resolution and is shown before generation.";
}
function K(e = "en") {
	return e === "zh" ? "永久有效。无需订阅。一次性购买。" : "Never expires. No subscription. One-time purchase.";
}
//#endregion
//#region assets/credit-pack-picker.mjs
var De = /* @__PURE__ */ new WeakMap(), q = /* @__PURE__ */ new WeakMap();
function J(e) {
	if (q.has(e)) return q.get(e);
	let t = Promise.all([
		"credit-pack-cards",
		"credit-pack-picker",
		"credit-pricing"
	].map((t) => {
		let n = e.querySelector(`link[data-credit-style="${t}"]`);
		if (n?.sheet) return Promise.resolve();
		let r = n || e.createElement("link");
		return new Promise((i, a) => {
			let o = () => {
				clearTimeout(l), r.removeEventListener("load", s), r.removeEventListener("error", c);
			}, s = () => {
				o(), i();
			}, c = () => {
				o(), r.remove(), a(Object.assign(/* @__PURE__ */ Error("Credit pack styles did not load."), { code: "PACKS_UNAVAILABLE" }));
			}, l = setTimeout(c, 15e3);
			r.addEventListener("load", s), r.addEventListener("error", c), n || (r.rel = "stylesheet", r.href = `/assets/${t}.css?v=20261113-simple`, r.dataset.creditStyle = t, e.head.append(r));
		});
	}));
	return q.set(e, t), t.catch(() => {
		q.get(e) === t && q.delete(e);
	}), t;
}
typeof document < "u" && J(document).catch(() => {});
function Oe(e, t, n) {
	if (!Number.isSafeInteger(e) || !Number.isSafeInteger(t) || e < 0 || t < 0 || e <= t) return null;
	try {
		let r = he(e - t, n === "zh" ? "zh-CN" : "en-US");
		return n === "zh" ? `还需至少 ${r} 积分。` : `You need at least ${r} more credits.`;
	} catch {
		return null;
	}
}
function ke({ locale: e = "en", eventTarget: t = window, onPurchase: n, errorMessage: r, requiredCredits: i, availableCredits: a }) {
	let o = t.document;
	if (De.has(o)) return De.get(o);
	let s = (t, n) => e === "zh" ? n : t, c = Oe(i, a, e), l = J(o), u = o.activeElement, d = o.createElement("dialog");
	d.className = "credit-picker", d.setAttribute("aria-labelledby", "credit-picker-title"), d.innerHTML = `<button type="button" class="credit-picker-close" aria-label="${s("Close", "关闭")}">×</button>
    <header>${c ? `<h2 id="credit-picker-title" class="credit-picker-shortfall">${c}</h2><p class="credit-picker-pack-label">${s("Credit packs", "积分包")}</p>` : `<h2 id="credit-picker-title">${s("Credit packs", "积分包")}</h2>`}
      <p class="credit-pack-terms-summary">${K(e)}</p></header>
    <div class="credit-picker-options" role="group" aria-label="${s("Credit packs", "积分包")}">
      ${ge.map((t) => Te(t, e, { purchaseButton: !0 })).join("")}</div>
    <p class="credit-picker-note">${Ee(e)}</p>
    <p class="credit-picker-error" role="alert" hidden></p>`, o.body.append(d);
	let f = [...d.querySelectorAll("button[data-credit-pack-buy]")], p = d.querySelector(".credit-picker-error"), m = !1, h = !1, g, _, v, y = new Promise((e, t) => {
		g = e, _ = t;
	});
	De.set(o, y);
	let b = (e, t = null) => {
		h || (h = !0, d.open && d.close(), d.remove(), De.delete(o), v !== void 0 && (o.documentElement.style.overflow = v), u?.focus?.(), t ? _(t) : g(e));
	};
	return d.querySelector(".credit-picker-close").addEventListener("click", () => b(!1)), d.addEventListener("cancel", (e) => {
		e.preventDefault(), b(!1);
	}), d.addEventListener("click", (e) => {
		if (e.target === d) {
			let t = d.getBoundingClientRect();
			(e.clientX < t.left || e.clientX > t.right || e.clientY < t.top || e.clientY > t.bottom) && b(!1);
		}
	}), f.forEach((t) => t.addEventListener("click", async () => {
		if (m) return;
		m = !0, p.hidden = !0;
		let i = t.textContent;
		f.forEach((e) => {
			e.disabled = !0;
		}), t.textContent = s("Opening checkout…", "正在打开付款…");
		try {
			await n(t.dataset.packId), b(!0);
		} catch (n) {
			if (h) return;
			p.textContent = r(n, e), p.hidden = !1, m = !1, f.forEach((e) => {
				e.disabled = !1;
			}), t.textContent = i;
		}
	})), l.then(() => {
		h || (v = o.documentElement.style.overflow, o.documentElement.style.overflow = "hidden", d.showModal(), f[0]?.focus());
	}).catch((e) => b(!1, e)), y;
}
//#endregion
//#region assets/credit-return.mjs
var Y = "https://checkout-return.invalid", Ae = /* @__PURE__ */ new Set([
	"checkout",
	"session_id",
	"return_to",
	"returnto",
	"auth",
	"auth_return",
	"auth_nonce",
	"auth_cancelled",
	"code",
	"state",
	"error",
	"error_description",
	"access_token",
	"id_token",
	"refresh_token",
	"token",
	"token_type",
	"next",
	"redirect",
	"redirect_uri",
	"redirectto",
	"callbackurl"
]);
function X(e) {
	if (typeof e != "string" || e.length > 2048 || !e.startsWith("/") || e.startsWith("//") || /[\\\u0000-\u0020\u007f]/.test(e)) return null;
	let t = e.split(/[?#]/, 1)[0];
	if (/%(?:2f|5c|2e|25|0[0-9a-f]|1[0-9a-f]|7f)/i.test(t)) return null;
	try {
		let n = decodeURIComponent(t), r = new URL(e, Y);
		if (r.origin !== Y || r.pathname !== t || /^\/(?:zh\/)?(?:api|admin|assets|app-assets|_serverFn|_build|\.well-known)(?:\/|$)/i.test(n) || /\.(?:m?js|css|json|xml|txt|png|jpe?g|webp|svg|ico|mp4|webm|woff2?)$/i.test(n)) return null;
		for (let e of [...r.searchParams.keys()]) Ae.has(e.toLowerCase()) && r.searchParams.delete(e);
		return [...new URLSearchParams(r.hash.slice(1)).keys()].some((e) => Ae.has(e.toLowerCase())) && (r.hash = ""), r.pathname + r.search + r.hash;
	} catch {
		return null;
	}
}
function Z(e = globalThis.location) {
	return !e || typeof e.pathname != "string" ? null : X(e.pathname + (e.search || "") + (e.hash || ""));
}
//#endregion
//#region assets/credit-checkout.mjs
var je = "seedance_credit_checkout_v1", Me = 6e5;
function Q(e, t = "en") {
	let n = t === "zh";
	return e?.code === "PACKS_UNAVAILABLE" ? n ? "套餐暂时无法加载，请重试。" : "Could not load credit packs. Please try again." : e?.code === "BILLING_HOLD" ? n ? "此账户的购买权限暂时受限，请联系支持。" : "This account is temporarily restricted from purchasing. Please contact support." : e?.code === "BILLING_UNAVAILABLE" ? n ? "付款服务暂时不可用，请稍后重试。" : "The payment service is temporarily unavailable. Please try again later." : e?.code === "POPUP_BLOCKED" ? n ? "浏览器拦截了付款窗口，请允许本站打开新窗口后重试。" : "Your browser blocked the checkout window. Allow pop-ups for this site and try again." : n ? "无法打开付款页面，请重试。" : "Could not open checkout. Please try again.";
}
function Ne(e = "en", t = Z(), n = null, r = !1) {
	let i = X(t), a = new URLSearchParams();
	return i && a.set("return_to", i), n && a.set("pack", n), r && a.set("purchase", "1"), `${e === "zh" ? "/zh" : ""}/checkout${a.size ? "?" + a : ""}`;
}
function Pe({ locale: e = "en", eventTarget: t = window, requestCheckout: n = Le, returnTo: r = Z(t.location), requiredCredits: i, availableCredits: a } = {}) {
	return ke({
		locale: e,
		eventTarget: t,
		requiredCredits: i,
		availableCredits: a,
		errorMessage: Q,
		onPurchase: (i) => Fe({
			locale: e,
			eventTarget: t,
			requestCheckout: n,
			returnTo: r,
			packId: i
		})
	});
}
async function Fe({ locale: e = "en", eventTarget: t = window, requestCheckout: n = Le, returnTo: r = Z(t.location), packId: i = _e } = {}) {
	let a = t.open(`/assets/checkout-loading?lang=${e === "zh" ? "zh" : "en"}`, "_blank");
	if (!a) throw new Ie("POPUP_BLOCKED");
	a.opener = null;
	try {
		let t = X(r), o = await n({
			locale: e,
			packId: i,
			...t ? { returnTo: t } : {}
		});
		a.closed || a.location.replace(o);
	} catch (t) {
		if (a.closed) return;
		if (t?.code === "AUTH_REQUIRED") {
			a.location.replace(Ne(e, r, i, !0));
			return;
		}
		throw a.close(), t;
	}
}
var Ie = class extends Error {
	constructor(e = "CHECKOUT_FAILED") {
		super("Could not open checkout."), this.code = e;
	}
};
async function Le({ locale: e = "en", returnTo: t = Z(), fetchImpl: n = fetch, packId: r = _e } = {}) {
	let i = X(t), a = await n(`/api/billing/checkout?${new URLSearchParams({
		locale: e === "zh" ? "zh" : "en",
		...i ? { returnTo: i } : {}
	})}`, {
		method: "POST",
		credentials: "same-origin",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ packId: r }),
		signal: AbortSignal.timeout(35e3)
	}), o = await a.json().catch(() => ({}));
	if (!a.ok) throw new Ie([
		"AUTH_REQUIRED",
		"BILLING_HOLD",
		"BILLING_UNAVAILABLE"
	].includes(o.code) ? o.code : "CHECKOUT_FAILED");
	let s;
	try {
		s = new URL(o.url);
	} catch {
		throw new Ie();
	}
	if (s.protocol !== "https:" || s.hostname !== "checkout.stripe.com" || s.username || s.password) throw new Ie();
	return s.href;
}
function Re(e) {
	try {
		return e ?? globalThis.sessionStorage;
	} catch {
		return null;
	}
}
function ze({ storage: e = null, path: t = "", now: n = Date.now() } = {}) {
	try {
		Re(e)?.setItem(je, JSON.stringify({
			path: t,
			at: n
		}));
	} catch {}
}
function $(e = null) {
	try {
		Re(e)?.removeItem(je);
	} catch {}
}
function Be({ storage: e = null, path: t = "", now: n = Date.now() } = {}) {
	try {
		let r = JSON.parse(Re(e)?.getItem(je) || "null");
		return !r || !Number.isSafeInteger(r.at) || n < r.at || n - r.at > Me ? ($(e), !1) : r.path === t;
	} catch {
		return $(e), !1;
	}
}
function Ve(e, t, n = []) {
	if (e === "cancelled") return "cancelled";
	if (e !== "success") return null;
	let r = t && n.find((e) => e.sessionId === t);
	return r?.status === "paid" ? "paid" : r?.status === "reversed" ? "reversed" : "pending";
}
//#endregion
//#region app/home-purchase.mjs
function He({ guest: e, remaining: t, duration: n, freeBudgetBlocked: r = !1, paidRemaining: i = 0 }) {
	return e ? t !== null && t < 5 ? "auth" : "generate" : r ? i >= Number(n) ? "paid-generate" : "buy" : t !== null && t < Number(n) ? "buy" : "generate";
}
function Ue({ locale: e = "en", path: t = "/", storage: n = null, saveDraft: r = async () => {}, requestCheckout: i = Le, openAuth: a = async () => !1, navigate: o = () => {}, openPurchase: s = null, onBusy: c = () => {}, onMessage: l = () => {}, onAuthenticated: u = () => {}, callbackURL: d = "" } = {}) {
	let f = !1, p = !1, m = 0, h = (e) => {
		f = e, c(e);
	};
	async function g({ mode: e = "login", purchase: i = !1 } = {}) {
		if (f || p) return;
		p = !0;
		let o = m;
		$(n), i && ze({
			storage: n,
			path: t
		});
		try {
			let t = await a({
				mode: e,
				callbackURL: d,
				beforeRedirect: r
			});
			if (o !== m) return;
			$(n), t && (u(), p = !1, i && await _());
		} catch {
			$(n), l("auth-error");
		} finally {
			p = !1;
		}
	}
	async function _(a = {}) {
		if (f || p) return;
		if (s) {
			$(n), h(!0), l("");
			try {
				await s(a);
			} catch (e) {
				l(e?.code === "BILLING_HOLD" ? "hold" : e?.code === "BILLING_UNAVAILABLE" ? "unavailable" : e?.code === "POPUP_BLOCKED" ? "popup" : "checkout-error");
			} finally {
				h(!1);
			}
			return;
		}
		let c = m;
		h(!0), l(""), $(n);
		let u = "draft";
		try {
			if (await r(), c !== m) return;
			u = "checkout";
			let n = await i({
				locale: e,
				returnTo: t
			});
			c === m && o(n);
		} catch (e) {
			if (c !== m) return;
			if (h(!1), e.code === "AUTH_REQUIRED") {
				await g({ purchase: !0 });
				return;
			}
			l(u === "draft" ? "draft-error" : e.code === "BILLING_HOLD" ? "hold" : "checkout-error");
		}
	}
	function v() {
		m++, p = !1, h(!1), $(n);
	}
	return {
		buy: _,
		auth: g,
		reset: v
	};
}
function We({ eventTarget: e = window, doc: t = document, fetchImpl: n = fetch } = {}) {
	let r = t.documentElement.lang.startsWith("zh") ? "zh" : "en", i = r === "zh" ? "/zh/" : "/", a = (e, t) => r === "zh" ? t : e, o = (e) => {
		let n = {
			"draft-error": a("Could not save your draft. Please try again before leaving this page.", "无法保存草稿，请重试后再离开页面。"),
			"checkout-error": a("Could not open checkout. Please try again.", "无法打开付款页面，请重试。"),
			"auth-error": a("Could not open sign in. Please try again.", "无法打开登录窗口，请重试。"),
			hold: Q({ code: "BILLING_HOLD" }, r),
			unavailable: Q({ code: "BILLING_UNAVAILABLE" }, r),
			popup: Q({ code: "POPUP_BLOCKED" }, r),
			pending: a("Waiting for payment confirmation. Your draft is saved.", "正在等待支付确认，你的草稿已保留。"),
			cancelled: a("Checkout cancelled. Your draft is still here.", "已取消付款，草稿已保留。"),
			reversed: a("This payment was reversed. Please check your billing history.", "此笔付款已撤销，请查看账单记录。"),
			"pending-long": a("Payment confirmation is taking longer. Refresh or check your billing history.", "支付仍待确认，请稍后刷新或查看账单记录。")
		}, i = t.querySelector("[data-home-payment-status]");
		i && (i.textContent = n[e] || "", i.hidden = !i.textContent);
	};
	async function s() {
		let t = { promises: [] };
		e.dispatchEvent(new CustomEvent("seedance:home-before-leave", { detail: t })), await Promise.all(t.promises);
	}
	let c = new URL(i, e.location.origin);
	c.searchParams.set("auth_return", "1"), c.searchParams.set("lang", r), c.hash = "create";
	let l = new URL(i, e.location.origin);
	l.searchParams.set("auth_cancelled", "1"), l.searchParams.set("lang", r), l.hash = "create";
	let u = () => e.dispatchEvent(new Event("seedance:auth-changed")), d = "seedance:home:oauth-return", f = () => {
		try {
			e.sessionStorage.removeItem(d);
		} catch {}
	}, p = Ue({
		locale: r,
		path: i,
		saveDraft: s,
		callbackURL: c.href,
		openPurchase: (t) => Pe({
			...t,
			locale: r,
			eventTarget: e,
			requestCheckout: (e) => Le({
				...e,
				fetchImpl: n
			})
		}),
		requestCheckout: (e) => Le({
			...e,
			fetchImpl: n
		}),
		openAuth: async (t) => {
			let n = crypto.randomUUID(), r = new URL(t.callbackURL);
			r.searchParams.set("auth_nonce", n);
			try {
				return await (await import(
					/* @vite-ignore */
					"/assets/home-auth.js?v=20261111-sign-in"
)).openHomeAuth({
					...t,
					callbackURL: r.href,
					errorCallbackURL: l.href,
					beforeRedirect: async () => {
						await t.beforeRedirect(), e.sessionStorage.setItem(d, JSON.stringify({
							token: n,
							path: i,
							at: Date.now()
						}));
					}
				});
			} finally {
				f();
			}
		},
		navigate: (t) => e.location.assign(t),
		onMessage: o,
		onBusy: (n) => {
			t.querySelectorAll("[data-home-buy]").forEach((e) => {
				e.setAttribute("aria-busy", String(n)), e.tagName === "BUTTON" && (e.disabled = n);
			}), e.dispatchEvent(new CustomEvent("seedance:home-purchase-state", { detail: { busy: n } }));
		}
	}), m = (e) => {
		if (e.target.closest(".auth-dialog-backdrop") || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		let t = e.target.closest("[data-home-buy], .home-member-purchase"), n = e.target.closest("[data-home-auth], [data-account-login]");
		t ? (e.preventDefault(), p.buy()) : n && (e.preventDefault(), p.auth({ mode: n.dataset.homeAuth || "login" }));
	};
	t.addEventListener("click", m);
	let h = (e) => {
		p.buy(e.detail || {});
	}, g = (e) => {
		p.auth({ mode: e.detail?.mode || "register" });
	};
	e.addEventListener("seedance:home-buy", h), e.addEventListener("seedance:home-auth", g);
	let _ = 0, v, y, b = new URLSearchParams(e.location.search), x = b.get("checkout"), S = b.get("session_id");
	async function C() {
		if (x !== "success" || !/^cs_[A-Za-z0-9_]{1,240}$/.test(S || "")) return;
		let t = ++_;
		clearTimeout(v), y?.abort(), y = new AbortController();
		let r = 0;
		o("pending");
		let i = async () => {
			if (t === _) {
				try {
					let r = await n("/api/billing/history", {
						credentials: "same-origin",
						cache: "no-store",
						signal: y.signal
					});
					if (!r.ok) throw Error("history");
					let i = await r.json();
					if (t !== _) return;
					let a = Ve("success", S, Array.isArray(i.orders) ? i.orders : []);
					if (a === "paid" || a === "reversed") {
						o(a), a === "paid" && e.dispatchEvent(new Event("seedance:payment-verified"));
						return;
					}
				} catch {
					if (t !== _) return;
				}
				++r < 12 ? v = setTimeout(i, 5e3) : o("pending-long");
			}
		};
		i();
	}
	let w = () => {
		x === "success" && C();
	};
	e.addEventListener("seedance:auth-changed", w), e.addEventListener("seedance:account-changed", w), x === "cancelled" ? o("cancelled") : x === "success" && C();
	let T = (e) => {
		e.persisted && (p.reset(), t.querySelector(".auth-dialog-close")?.click(), u(), x === "success" && C());
	};
	if (e.addEventListener("pageshow", T), b.get("auth_cancelled") === "1") {
		$(), f();
		let t = new URL(e.location.href);
		for (let e of [
			"auth_cancelled",
			"auth_return",
			"auth_nonce",
			"error",
			"error_description"
		]) t.searchParams.delete(e);
		e.history.replaceState(e.history.state, "", t.href), u();
	} else if (b.get("auth_return") === "1") {
		let t;
		try {
			t = JSON.parse(e.sessionStorage.getItem(d) || "null");
		} catch {}
		let r = t?.token === b.get("auth_nonce") && t?.path === i && Number.isSafeInteger(t?.at) && Date.now() >= t.at && Date.now() - t.at <= 6e5 && Be({ path: i });
		$(), f();
		let a = new URL(e.location.href);
		a.searchParams.delete("auth_return"), a.searchParams.delete("auth_nonce"), e.history.replaceState(e.history.state, "", a.href), n("/api/auth/get-session", {
			credentials: "same-origin",
			cache: "no-store"
		}).then((e) => e.ok ? e.json() : null).then((e) => {
			u(), r && e?.user?.id && p.buy();
		}).catch(() => $());
	} else $(), f();
	return () => {
		p.reset(), _++, clearTimeout(v), y?.abort(), t.removeEventListener("click", m), e.removeEventListener("seedance:home-buy", h), e.removeEventListener("seedance:home-auth", g), e.removeEventListener("pageshow", T), e.removeEventListener("seedance:auth-changed", w), e.removeEventListener("seedance:account-changed", w);
	};
}
//#endregion
//#region app/prompt-optimization-policy.mjs
var Ge = 80, Ke = 150, qe = /[\p{Script_Extensions=Han}\p{Script_Extensions=Hiragana}\p{Script_Extensions=Katakana}\p{Script_Extensions=Hangul}]/u, Je = /[\p{L}\p{N}]/u, Ye = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu;
function Xe(e, t) {
	if (typeof t == "boolean") return t;
	let n = 0;
	return (Array.from(String(e ?? "").normalize("NFC"), (e) => qe.test(e) && Je.test(e) ? (n += 1, " ") : e).join("").match(Ye) ?? []).length * Ke + n * Ge < 12e3;
}
//#endregion
//#region app/prompt-optimization.mjs
function Ze(e, { zh: t = !1 } = {}) {
	let n = e.ownerDocument;
	e.nextElementSibling?.matches("[data-prompt-optimization]") && e.nextElementSibling.remove();
	let r = n.createElement("div");
	r.dataset.promptOptimization = "", r.hidden = !0, r.style.cssText = "margin:10px 0 16px;font:inherit;font-size:13px;color:#bbcbd6;";
	let i = n.createElement("label");
	i.style.cssText = "display:inline-flex;align-items:center;gap:8px;cursor:pointer;font:inherit;";
	let a = n.createElement("input");
	a.type = "checkbox", a.checked = !0, a.style.cssText = "width:16px;height:16px;margin:0;padding:0;accent-color:#78dcd3;", i.append(a, n.createTextNode(t ? "提示词优化" : "Optimize prompt"));
	let o = n.createElement("small");
	o.dataset.promptOptimizationHint = "", o.textContent = t ? "较长提示词默认保留原文，可手动开启优化。" : "Longer prompts use your original text by default. You can turn optimization on.", o.style.cssText = "display:none;margin-top:6px;font-size:12px;line-height:1.5;color:#a4b6c4;";
	let s, c = !0, l = () => c ? Xe(e.value, s) : s !== !1;
	function u() {
		a.checked = l(), o.hidden = typeof s == "boolean" || a.checked, o.style.display = o.hidden ? "none" : "block";
	}
	let d = n.createElement("small");
	d.setAttribute("role", "status"), d.style.cssText = "display:none;margin-top:6px;font-size:12px;color:#a4b6c4;", d.hidden = !0;
	let f = n.createElement("details");
	f.hidden = !0, f.style.cssText = "margin-top:8px;font-size:12px;";
	let p = n.createElement("summary");
	p.textContent = t ? "✓ 已优化 · 查看本次提示词" : "✓ Optimized · View prompt used", p.style.cssText = "cursor:pointer;color:#78dcd3;padding:4px 0;";
	let m = n.createElement("div");
	m.style.cssText = "margin-top:8px;padding:12px;border:1px solid #293d4b;border-radius:10px;background:#101922;";
	let h = n.createElement("pre");
	h.style.cssText = "margin:0 0 10px;max-height:220px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;line-height:1.6;color:#dbe7ee;user-select:text;";
	let g = n.createElement("button");
	g.type = "button";
	let _ = t ? "复制" : "Copy";
	g.textContent = _, g.setAttribute("aria-live", "polite"), g.style.cssText = "font:inherit;padding:5px 12px;border:1px solid #385266;border-radius:6px;background:#1a2b3a;color:#fff;cursor:pointer;";
	let v = 0, y = !1;
	g.addEventListener("click", async () => {
		let e = v, r = h.textContent;
		if (r) try {
			await n.defaultView.navigator.clipboard.writeText(r), v === e && (g.textContent = t ? "已复制" : "Copied");
		} catch {
			v === e && (g.textContent = t ? "请选择文本复制" : "Select text to copy");
		}
	}), m.append(h, g), f.append(p, m), r.append(i, o, d, f), e.after(r);
	function b() {
		v += 1, y = !1, d.hidden = !0, d.style.display = "none", d.textContent = "", f.hidden = !0, f.open = !1, h.textContent = "", g.textContent = _;
	}
	return a.addEventListener("change", () => {
		s = a.checked, u(), b();
	}), e.addEventListener("input", u), u(), {
		get enabled() {
			return l();
		},
		get choice() {
			return s;
		},
		set choice(e) {
			s = typeof e == "boolean" ? e : void 0, u();
		},
		update({ guest: e, busy: t, visible: n = !0 }) {
			c = e, u(), r.hidden = !n, a.disabled = t, !t && y && b();
		},
		start({ pending: e = !0 } = {}) {
			b(), e && !r.hidden && l() && (y = !0, d.hidden = !1, d.style.display = "block", d.textContent = t ? "正在准备生成，优化完成后可在此查看提示词。" : "Preparing your video. The optimized prompt will appear here when ready.", c || (d.textContent = t ? "提示词优化已开启，正在准备视频。" : "Prompt optimization enabled. Preparing your video."));
		},
		result(e, n) {
			if (b(), e === "optimized" && typeof n == "string" && n.trim()) {
				h.textContent = n, f.hidden = !1;
				return;
			}
			d.hidden = e !== "fallback", d.style.display = e === "fallback" ? "block" : "none", d.textContent = e === "fallback" ? t ? "提示词优化暂不可用，本次使用原提示词生成。" : "Optimization unavailable. Using your original prompt." : "";
		},
		destroy() {
			e.removeEventListener("input", u), r.remove();
		}
	};
}
//#endregion
//#region app/guest-video.mjs
function Qe(e, t, n) {
	let r = t ? [5] : Array.from({ length: 12 }, (e, t) => t + 4);
	if ([...e.options].map((e) => Number(e.value)).join() === r.join()) return;
	let i = e.value;
	e.replaceChildren(...r.map((t) => {
		let r = e.ownerDocument.createElement("option");
		return r.value = String(t), r.textContent = n(t), r;
	})), e.value = r.includes(Number(i)) ? i : "5";
}
//#endregion
//#region app/video-example-prompt.mjs
function $e(e, t = 5, n = "en") {
	let r = Number(t) <= 5 && typeof e.trialPrompt == "string", i = r ? e.trialPrompt : e.prompt, a = r ? e.trialPromptZh : e.promptZh;
	return n === "zh" && typeof a == "string" ? a : i;
}
function et(e, t, n = "en") {
	let r = me.find((t) => t.trialPrompt && [
		t.prompt,
		t.promptZh,
		t.trialPrompt,
		t.trialPromptZh
	].some((t) => typeof t == "string" && t === e));
	return r ? $e(r, t, n) : e;
}
//#endregion
//#region app/video-completion-notification.mjs
function tt({ host: e, before: t = null, zh: n = !1, documentImpl: r = e.ownerDocument, windowImpl: i = r.defaultView, NotificationImpl: a = i?.Notification }) {
	let o = r.createElement("div");
	o.className = "video-completion-reminder", o.hidden = !0;
	let s = r.createElement("span");
	o.append(s), t ? e.insertBefore(o, t) : e.append(o);
	let c = !1, l = !1, u = !1, d = !1, f = !1, p, m = () => typeof a == "function" && i?.isSecureContext !== !1, h = () => m() ? a.permission : "unsupported";
	function g() {
		if (l) return;
		o.hidden = !c;
		let e = h(), t = e === "granted" ? n ? "桌面提醒已开启，可切换标签页，请保持此页面打开。" : "Desktop reminders enabled. You can switch tabs; keep this page open." : e === "denied" ? n ? "通知已被禁用。请在地址栏的网站设置中允许通知；视频也会保存到“我的作品”。" : "Notifications are blocked. Allow them in your browser’s site settings, or check My creations." : e === "unsupported" ? n ? "此浏览器暂不支持桌面提醒，完成后请在“我的作品”查看。" : "Desktop reminders are unavailable in this browser. Check My creations for your video." : d ? n ? "未能开启通知，请检查浏览器的网站权限。" : "Could not enable notifications. Check your browser’s site permissions." : n ? "允许浏览器通知后，切换标签页也能收到提醒。" : "Allow browser notifications to get a reminder while using another tab.";
		s.textContent !== t && (s.textContent = t);
	}
	async function _() {
		if (!(l || u || h() !== "default")) {
			u = !0, d = !1, g();
			try {
				await a.requestPermission();
			} catch {
				d = !0;
			} finally {
				g();
			}
		}
	}
	function v() {
		try {
			p?.close();
		} catch {}
		p = null;
	}
	return i?.addEventListener?.("focus", g), {
		requestPermission: _,
		setActive(e) {
			c = e, g();
		},
		reset() {
			v(), f = !1, d = !1;
		},
		complete(e, t = () => {}) {
			if (!(l || f) && (f = !0, !(h() !== "granted" || r.visibilityState !== "hidden" && r.hasFocus?.() !== !1))) try {
				p = new a(n ? "视频已生成 · SEEDANCE 3.0" : "Your video is ready · SEEDANCE 3.0", {
					body: n ? "点击返回查看和下载视频。" : "Click to view and download your video.",
					tag: "seedance-video-ready-" + (e || "current")
				}), p.onclick = () => {
					try {
						i?.focus?.();
					} catch {}
					v(), l || t();
				};
			} catch {}
		},
		destroy() {
			l = !0, v(), i?.removeEventListener?.("focus", g), o.remove();
		}
	};
}
var nt = "seedance:video:wait-start";
function rt({ host: e, before: t = null, isAuthenticated: n, zh: r = !1, onElapsed: i = () => {}, documentImpl: a = e.ownerDocument, storage: o, now: s = Date.now, setIntervalImpl: c = setInterval, clearIntervalImpl: l = clearInterval }) {
	try {
		o ??= globalThis.sessionStorage;
	} catch {}
	let u = a.createElement("aside");
	u.className = "video-wait-notice", u.hidden = !0, u.setAttribute("role", "status"), u.setAttribute("aria-live", "polite");
	let d = a.createElement("strong");
	d.textContent = r ? "高峰期稍慢" : "Taking a little longer during peak hours";
	let f = a.createElement("p");
	f.textContent = r ? "生成时间会随排队和视频内容变化，请留意进度更新。" : "Generation time varies with the queue and video content. Watch for progress updates.";
	let p = a.createElement("p");
	p.textContent = r ? "可以切换到其他标签页，允许浏览器通知后，完成时会自动提醒您。" : "You can use another tab. Once browser notifications are allowed, we’ll automatically notify you when your video is ready.";
	let m = a.createElement("small");
	m.textContent = r ? "请保持此页面打开，视频也会保存到“我的作品”。" : "Keep this page open. Your video will also be saved to My creations.", u.append(d, f, p, m), t ? e.insertBefore(u, t) : e.append(u);
	let h = tt({
		host: e,
		before: t,
		zh: r,
		documentImpl: a
	});
	if (a.head && !a.querySelector("[data-video-wait-styles]")) {
		let e = a.createElement("link");
		e.rel = "stylesheet", e.href = "/assets/video-wait-notice.css?v=20261101-notifications", e.setAttribute("data-video-wait-styles", ""), a.head.append(e);
	}
	let g = null, _ = 0, v = "", y = !0, b = "", x = "", S = () => {
		let e = g !== null && y, t = e && n();
		h.setActive(t), u.hidden = !t || s() - _ < 6e4, i(e ? Math.max(0, s() - _) : null);
	}, C = () => {
		x && a.title === x && (a.title = b), x = "";
	}, w = () => {
		a.visibilityState !== "hidden" && C();
	};
	a.addEventListener?.("visibilitychange", w);
	function T({ clearSaved: e = !1, completed: t = !1, onReadyClick: s } = {}) {
		if (g !== null && l(g), g = null, u.hidden = !0, h.setActive(!1), t && n() && h.complete(v, s), i(null), e) try {
			let e = JSON.parse(o?.getItem("seedance:video:wait-start") || "null");
			v && e?.taskId === v && o?.removeItem(nt);
		} catch {}
		t && n() && a.visibilityState === "hidden" && (b = a.title, x = (r ? "✓ 视频已生成 — " : "✓ Video ready — ") + b, a.title = x);
	}
	return {
		prepareNotifications() {
			n() && h.requestPermission();
		},
		start(e = "") {
			T(), C(), h.reset(), v = e, _ = s();
			try {
				let t = JSON.parse(o?.getItem("seedance:video:wait-start") || "null");
				e && t?.taskId === e && Number.isFinite(t.startedAt) && t.startedAt <= _ && _ - t.startedAt < 864e5 && (_ = t.startedAt);
			} catch {}
			g = c(S, 1e3), S();
		},
		bindTask(e) {
			v = e;
			try {
				o?.setItem(nt, JSON.stringify({
					taskId: v,
					startedAt: _
				}));
			} catch {}
		},
		setVisible(e) {
			y = e, S();
		},
		stop: T,
		destroy() {
			T(), C(), h.destroy(), a.removeEventListener?.("visibilitychange", w), u.remove();
		}
	};
}
//#endregion
//#region app/video-progress.mjs
function it(e) {
	let t = e.ownerDocument, n = t.createElement("div");
	n.dataset.videoProgress = "", n.hidden = !0, n.style.cssText = "width:80%;max-width:520px;margin:16px auto;color:#83dfd9;font:600 14px/1.5 sans-serif;text-align:center;";
	let r = t.createElement("span"), i = t.createElement("progress");
	return i.max = 100, i.setAttribute("aria-label", "Video generation progress"), i.style.cssText = "display:block;width:100%;height:10px;margin-top:8px;accent-color:#78dcd3;", n.append(r, i), e.append(n), {
		mount(e) {
			e.append(n);
		},
		reset({ visible: e = !1 } = {}) {
			n.hidden = !e, i.removeAttribute("value"), r.textContent = "";
		},
		update(e) {
			if (typeof e != "number" || !Number.isFinite(e)) return;
			let t = Math.max(0, Math.min(100, e));
			n.hidden = !1, i.value = t, r.textContent = `${Math.round(t)}%`;
		},
		destroy() {
			n.remove();
		}
	};
}
//#endregion
//#region app/generation-preview.mjs
function at(e, t, n = !1) {
	let r = Math.max(0, Math.floor((t - e) / 1e3)), i = r - (n && r >= 121 ? 60 : 0);
	return `${Math.floor(i / 60)}:${String(i % 60).padStart(2, "0")}`;
}
//#endregion
//#region app/video-form-feedback.mjs
function ot(e, t, { zh: n = !1 } = {}) {
	let r = e.getAttribute("aria-describedby");
	t && e.setAttribute("aria-describedby", [r, t.id].filter(Boolean).join(" "));
	function i() {
		e.removeAttribute("aria-invalid"), t && (t.hidden = !0, t.textContent = "");
	}
	function a() {
		return i(), e.value.trim() ? !0 : (t && (t.textContent = n ? "请先描述你想生成的视频。" : "Please describe the video you want to create.", t.hidden = !1), e.setAttribute("aria-invalid", "true"), e.focus(), !1);
	}
	let o = () => {
		e.value.trim() && i();
	};
	return e.addEventListener("input", o), {
		validate: a,
		clear: i,
		destroy() {
			e.removeEventListener("input", o), i(), r === null ? e.removeAttribute("aria-describedby") : e.setAttribute("aria-describedby", r);
		}
	};
}
//#endregion
//#region app/video-credit-pricing.mjs
var st = Object.freeze({
	numerator: 1,
	denominator: 1
}), ct = Object.freeze({
	numerator: 5,
	denominator: 3
}), lt = Object.freeze({
	"768p": st,
	"1080p": ct
}), ut = Object.freeze({
	"seedance-2-5": lt,
	"minimax-h3": lt,
	vgenv_v3_base_standard_768p: Object.freeze({ "768p": st }),
	vgenv_v3_base_standard_768p_2x: Object.freeze({ "1080p": ct })
});
function dt({ duration: e, resolution: t = "768p", model: n = "seedance-2-5" }) {
	let r = Object.hasOwn(ut, n) ? ut[n] : void 0, i = r && Object.hasOwn(r, t) ? r[t] : void 0;
	return i && Number.isInteger(e) && e >= 4 && e <= 15 ? Math.ceil(e * i.numerator / i.denominator) : null;
}
new Map([
	["vgenv_v3_base_standard_768p", {
		model: "vgenv_v3_base_standard_768p",
		resolution: "768p"
	}],
	["vgenv_v3_base_standard_768p_2x", {
		model: "vgenv_v3_base_standard_768p_2x",
		resolution: "1080p"
	}],
	...[
		"yir:minimax-h3:metaso:text-to-video",
		"yir:minimax-h3:metaso:image-to-video",
		"seeapi:minimax-h3-max-turbo:text-to-video",
		"seeapi:minimax-h3-max-turbo:image-to-video"
	].map((e) => [e, {
		model: "minimax-h3",
		resolution: "768p",
		durations: [5]
	}]),
	...[
		"minimax_h3_lightx2v_no_pic",
		"minimax_h3_image_audio_to_video_v2_15s",
		"minimax_h3_zm_u24"
	].map((e) => [e, {
		model: "minimax-h3",
		resolution: "768p",
		durations: [
			5,
			10,
			15
		]
	}])
]);
//#endregion
//#region app/home-video.mjs
var ft = me.slice(0, 3);
function pt(e = document.querySelector("[data-home-video]"), { fetchImpl: t = fetch, requestImpl: n = fe, pollImpl: r = de } = {}) {
	if (!e) return () => {};
	let i = document.documentElement.lang.startsWith("zh"), a = (e, t) => i ? t : e, o = (t) => e.querySelector(`[data-home-${t}]`), s = o("form"), c = o("prompt"), l = o("duration"), u = o("ratio"), d = o("resolution"), f = ot(c, o("prompt-error"), { zh: i }), p = it(o("pending")), m = Ze(c, { zh: i }), h = g(c, {
		zh: i,
		onError: (e) => q(e, !0)
	}), _ = o("file"), y = o("reference"), b = o("reference-grid") || Object.assign(document.createElement("div"), { className: "home-reference-grid" });
	b.parentNode || (b.dataset.homeReferenceGrid = "", y.append(b));
	let x = e.querySelector("[data-home-mode=\"reference\"]"), S = x.textContent, C = x.cloneNode(!1);
	C.dataset.homeMode = "frames", C.textContent = a("First & last frame", "首尾帧"), C.hidden = !0, x.after(C);
	let w = pe({
		before: y,
		zh: i,
		onChange: () => {
			F = !0, Z();
		},
		onError: (e) => q(e, !0)
	});
	_.multiple = !0, o("thumb")?.remove(), o("remove")?.remove();
	let T = o("generate"), ee = o("status"), E = o("player"), D = o("pending"), O = o("result"), ne = o("examples"), k = [...o("model").options].find((e) => e.value === "minimax-h3") || o("model").options[0];
	k.textContent;
	let A = o("choose").querySelector("small");
	A?.textContent;
	let j = [], M = "text", N = !1, P = !1, F = !1, ie = "", I = !1, L = null, R = "", z = !1, oe = null, se = 0, B = !1, V = !1, ce = 0, le = 0, ue = !1, H = !1, me = 0, he, _e, W = "", G = 5, be = Promise.resolve(), Ce = !1, we = e.querySelector(".home-live-dot"), Te = rt({
		host: o("preview"),
		before: o("example-pagination") || O,
		isAuthenticated: () => V,
		zh: i,
		onElapsed: (e) => {
			we && (we.hidden = e === null, we.textContent = e === null ? "" : a("Waiting ", "已等待 ") + at(0, e, !0), we.style.fontVariantNumeric = "tabular-nums");
		}
	}), Ee = [], K = (e, t, n) => {
		e?.addEventListener(t, n), Ee.push(() => e?.removeEventListener(t, n));
	}, De = () => {
		I && V && re();
	};
	K(s, "focusin", De), K(s, "pointerdown", De);
	function q(e, t = !1) {
		ee.textContent = e, ee.classList.toggle("is-error", t);
	}
	let J = () => dt({
		duration: Number(l.value),
		resolution: d.value
	}) ?? 5, Oe = () => I || ue ? ce : L, ke = () => V ? I && L !== null && L < 5 ? "buy" : He({
		guest: I,
		remaining: L,
		duration: J(),
		freeBudgetBlocked: ue,
		paidRemaining: ce
	}) : "auth", Y = () => I ? G : 9, Ae = () => a("This trial supports 1 reference image. Remove extra images to continue.", "本次试用支持 1 张参考图，请移除多余图片后继续。"), X = () => I && Y() === 5 ? a("Use up to 5 reference images.", "最多上传 5 张参考图。") : Y() === 1 ? Ae() : a("Seedance 2.5 supports up to 9 reference images.", "Seedance 2.5 最多支持 9 张参考图。");
	function Z() {
		C.hidden = I && G !== 5, x.textContent = !I || G === 5 ? a("Multi-image reference", "多图参考") : S, w.update({
			visible: M === "frames",
			maxBytes: (I ? 10 : 5) * 1024 * 1024,
			disabled: N || B || H
		}), o("example-source") && (o("example-source").hidden = N || B || z), o("example-pagination") && (o("example-pagination").hidden = N || B || z), Qe(l, I, (e) => a(`${e} seconds`, `${e} 秒`)), o("duration-hint") && (o("duration-hint").hidden = !I);
		for (let e of l.options) e.disabled = I && Number(e.value) !== 5;
		I && !N && !B && (l.value = "5"), I && !N && !B && (d.value = "768p"), d.disabled = I || N || B || H;
		for (let e of d.options) e.disabled = I && e.value !== "768p";
		!N && !B && (c.value = et(c.value, l.value, i ? "zh" : "en")), m.update({
			guest: I,
			busy: N || B || H
		}), h.update({
			enabled: (!I || G === 5) && M === "reference" && !N && !B && !H,
			references: j
		});
		let t = ke(), n = M === "reference" && j.length > Y();
		T.disabled = N || B || H, T.setAttribute("aria-busy", String(N || B || H)), T.textContent = H ? a("Opening checkout…", "正在打开付款…") : N || B ? ie || a("Generating…", "正在生成…") : t === "auth" ? a(`Generate | ${U(J())} Credits`, `生成 | ${U(J())} 积分`) : a("Generate", "生成"), o("exhausted").hidden = !0;
		let r = o("account-notice");
		r && (r.hidden = !0, r.textContent = a(`This video needs ${U(J())} credits. Balance: ${U(L ?? 0)}. Add ${U(Math.max(0, J() - (L ?? 0)))} credits to continue.`, `本次视频需 ${U(J())} 积分，当前余额 ${U(L ?? 0)} 积分，还差 ${U(Math.max(0, J() - (L ?? 0)))} 积分。`)), l.disabled = u.disabled = c.disabled = _.disabled = o("model").disabled = N || B || H, e.querySelectorAll("[data-home-mode]").forEach((e) => {
			e.disabled = N || B || H, e.setAttribute("aria-pressed", String(e.dataset.homeMode === M));
		}), o("choose").disabled = N || B || H || j.length >= Y(), _.multiple = Y() > 1, k.textContent = I ? W || "MiniMax H3" : "Seedance 2.5", b.querySelectorAll("button").forEach((e) => {
			e.disabled = N || B || H;
		}), y.hidden = M !== "reference";
		let s = [...u.options].find((e) => e.value === "1:1");
		s && (s.disabled = !1);
		let f = v(u.value);
		b.querySelectorAll("img").forEach((e) => {
			e.style.aspectRatio = `${f.width} / ${f.height}`;
		}), o("reference-count") && (o("reference-count").textContent = `${j.length} / ${Y()}`), o("filename").textContent = Y() === 1 ? a("Choose or paste one image", "选择或粘贴一张参考图") : j.length ? a("Add more images", "继续添加参考图") : a("Choose or paste images", "选择或粘贴参考图"), A && (A.textContent = Y() === 1 ? a("1 first-frame image · PNG / JPEG / WebP · 10 MB", "1 张首帧参考图 · PNG / JPEG / WebP · 最大 10 MB") : I ? a("1–5 images · PNG / JPEG / WebP · 10 MB each", "1–5 张参考图 · PNG / JPEG / WebP · 每张最大 10 MB") : a("1–9 images · PNG / JPEG / WebP · 5 MB each", "1–9 张参考图 · PNG / JPEG / WebP · 每张最大 5 MB")), n && !N && !B ? q(X(), !0) : [Ae(), X()].includes(ee.textContent) && q(a("Reference images ready.", "参考图已就绪。"));
		let p = (e, t, n, r = "") => {
			let i = document.createElement("strong");
			i.textContent = n, e.replaceChildren(t, i, r);
		};
		V ? I ? o("balance").textContent = L === null ? a("Available — seconds", "可用 — 秒") : a(`${L} free seconds remaining`, `实际剩余 ${L} 秒免费额度`) : p(o("balance"), a("Available ", "可用 "), Oe() === null ? "—" : String(U(Oe())), a("", " 积分")) : o("balance").textContent = a("Balance shown after sign-in", "登录后显示余额");
		let g = I ? L : Oe();
		o("balance").classList.toggle("is-insufficient", V && g !== null && g < J() && !N && !B), V && I ? o("cost").textContent = a(`This video: ${l.value}s free`, `本次免费 ${l.value} 秒`) : p(o("cost"), a("Cost ", "本次消耗 "), String(U(J())), a(" credits", " 积分")), o("balance").title = !I && V ? a(`Balance: ${U(le)} video bonus · ${U(ce)} purchased credits`, `余额：${U(le)} 视频赠送积分 · ${U(ce)} 购买积分`) : "";
	}
	function je(e) {
		e && (L = e.remaining, e.context && (I = e.context === "guest-video"), (e.context === "account" || e.context === "guest-video") && window.dispatchEvent(new CustomEvent("seedance:credits-updated", { detail: e })), Z());
	}
	async function Me() {
		let n = ++me;
		he?.abort();
		let r = new AbortController();
		he = r;
		try {
			let i = await t("/api/credits/balance?guest_video=1", {
				headers: await te(),
				credentials: "same-origin",
				cache: "no-store",
				signal: r.signal
			}), a = await i.json();
			if (!P && n === me && i.ok && Number.isSafeInteger(a.credits?.remaining)) {
				I = a.credits.guest === !0, L = a.credits.remaining, V = a.credits.authenticated === !0, W = I && typeof a.credits.videoModelName == "string" ? a.credits.videoModelName : "", G = I ? a.credits.maxReferences === 1 ? 1 : 5 : 9, I && a.credits.videoResolutionLabel, ce = a.credits.paidRemaining || 0, le = a.credits.bonusRemaining || 0, Z(), clearTimeout(_e);
				let t = document.querySelector(".home-intro-copy");
				if (t) {
					t.dataset.trialState = V ? "account" : "guest";
					let n = t.querySelector(".home-trial-offer");
					n && (n.hidden = V);
					let r = t.querySelector("[data-home-account-offer]");
					r && (r.querySelector("[data-home-pack-price]").textContent = `US$${ve(ge[0]).price}`, r.hidden = !V);
					let i = t.querySelector(".home-member-offer");
					i && (i.hidden = !0);
					let a = e.querySelector(".home-network-limit");
					a && (a.hidden = !0);
				}
			}
		} catch {}
	}
	function Q(t, n = !1) {
		if (N || B || H) return;
		se = t;
		let r = ft[t];
		if (z || (E.src = r.src, E.poster = r.poster, E.muted = !0, E.loop = !1, o("example-title").textContent = r.title[+!!i], E.play().catch(() => {})), o("example-count").textContent = `${String(t + 1).padStart(2, "0")} / ${String(ft.length).padStart(2, "0")}`, e.querySelectorAll("[data-home-example-dot]").forEach((e) => {
			e.setAttribute("aria-pressed", String(Number(e.dataset.homeExampleDot) === t));
		}), n) {
			F = !0;
			let t = String(r.durationSeconds || 5);
			l.value = Array.from(l.options).some((e) => e.value === t && !e.disabled) ? t : "5", c.value = $e(r, l.value, i ? "zh" : "en"), f.clear(), u.value = "16:9", M = "text", Z(), c.focus(), e.scrollIntoView({
				behavior: "smooth",
				block: "start"
			});
		}
	}
	function Ne() {
		b.replaceChildren();
		for (let [e, t] of j.entries()) {
			let n = Object.assign(document.createElement("div"), { className: "home-reference-item" }), r = Object.assign(document.createElement("img"), {
				src: t.url,
				alt: a(`Image ${e + 1}: ${t.file.name}`, `参考图 ${e + 1}：${t.file.name}`)
			}), i = Object.assign(document.createElement("span"), { textContent: a(`Image ${e + 1}`, `参考图 ${e + 1}`) }), o = Object.assign(document.createElement("button"), {
				type: "button",
				textContent: "×"
			});
			o.dataset.homeRemoveReference = String(e), o.setAttribute("aria-label", a(`Remove reference image ${e + 1}`, `移除参考图 ${e + 1}`)), n.append(r, i, o), b.append(n);
		}
	}
	function Pe(e, { restoring: t = !1 } = {}) {
		if (N || B || H && !t || !e.length) return !1;
		if (e.length + j.length > Y()) return q(X(), !0), !1;
		try {
			ae(e, {
				existingCount: j.length,
				maxBytes: (I ? 10 : 5) * 1024 * 1024
			});
		} catch (e) {
			return q(e.message, !0), !1;
		}
		return j.push(...e.map((e) => ({
			file: e,
			url: URL.createObjectURL(e)
		}))), t || (F = !0), q(a("Reference images ready.", "参考图已就绪。")), Ne(), Z(), !0;
	}
	let Fe = () => ({
		prompt: c.value,
		duration: Number(l.value),
		resolution: d.value,
		aspectRatio: u.value,
		mode: M,
		optimizePrompt: m.choice,
		files: M === "frames" ? w.files : j.map((e) => e.file),
		taskId: R
	});
	K(window, "seedance:home-before-leave", (e) => {
		e.detail.promises.push(be.then(() => {
			if (N && !R) throw Error("Wait for the current submission");
			if (Ce && !F) throw Error("Restore the references before leaving");
			return xe(Fe());
		}));
	}), K(window, "seedance:home-purchase-state", (e) => {
		H = e.detail.busy, Z();
	}), K(window, "seedance:auth-changed", () => {
		ue = !1, L = null, Me();
	}), K(window, "seedance:account-changed", () => {
		ue = !1, L = null, Me();
	}), K(window, "seedance:payment-verified", () => {
		Me();
	}), K(window, "focus", () => {
		Me();
	});
	async function Ie(e) {
		e.preventDefault(), await Le(e.currentTarget.href);
	}
	async function Le(e) {
		try {
			await xe(Fe()), oe?.abort(), window.location.assign(e);
		} catch {
			q(a("Could not transfer the draft. Please try again.", "草稿暂时无法转入工作台，请重试。"), !0);
		}
	}
	document.querySelectorAll("[data-video-workbench]").forEach((e) => K(e, "click", Ie));
	async function Re(e = "", i = !1) {
		if (N || P) return;
		let s = Fe();
		ie = a(e ? "Checking generation progress…" : "Preparing your video…", e ? "正在查看生成进度…" : "正在准备生成…"), p.reset({ visible: !0 }), m.start({ pending: !e }), e && (B = !0), N = !0, z = !1, oe = new AbortController(), Te.start(e), D.hidden = !1, O.hidden = !0, ne.hidden = !0, E.hidden = !0, E.pause(), o("example-title").textContent = a("Your video", "你的视频"), q(a(e ? "Checking your video…" : "Preparing your video…", e ? "正在查看生成进度…" : "正在准备生成…")), Z(), matchMedia("(max-width: 760px)").matches && o("preview").scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
		try {
			e || await xe(s).catch(() => {});
			let c = {
				fetchImpl: t,
				signal: oe.signal,
				onStatus(e) {
					if (P) return;
					je(e.credits), p.update(e.progress);
					let t = e.status === "verifying" ? a("Verifying security…", "正在安全验证…") : e.status === "submitting" ? a("Submitting your request…", "正在提交生成请求…") : e.status === "queued" ? a("Queued for generation…", "已排队，等待生成…") : e.status === "running" ? a("Generating your video…", "正在生成视频…") : a("Checking generation progress…", "正在查看生成进度…");
					ie = t, Z(), o("pending-text").textContent = t, q(t);
				}
			}, l = e ? await r({
				...c,
				taskId: e
			}) : await n({
				...c,
				guest: I,
				optimizePrompt: s.optimizePrompt,
				inputMode: !I || G === 5 ? s.mode : void 0,
				onPromptOptimization: (e, t) => m.result(e, t),
				prompt: s.prompt,
				duration: s.duration,
				resolution: s.resolution,
				aspectRatio: s.aspectRatio,
				referenceFiles: s.mode === "text" ? [] : s.files,
				paidOnly: i,
				onTask(e) {
					R = e, B = !0, Te.bindTask(e);
					let t = D.querySelector("[data-creation-recovery]") || document.createElement("a");
					t.dataset.creationRecovery = "", t.hidden = !V, t.href = a("/creations", "/zh/creations"), t.textContent = a("You can return later · My creations ↗", "可稍后回来查看 · 我的作品 ↗"), D.append(t);
					try {
						sessionStorage.setItem(ye, e), sessionStorage.setItem("seedance:video:active-model", "minimax-h3");
					} catch {}
				}
			});
			if (P) return;
			je(l.credits), z = !0, B = !1, Te.stop({
				clearSaved: !0,
				completed: !0,
				onReadyClick: () => o("preview").scrollIntoView({
					behavior: "smooth",
					block: "center"
				})
			}), E.src = l.videoUrl, E.muted = !1, E.loop = !1, E.hidden = !1, D.hidden = !0, O.hidden = !1, o("download").href = l.videoUrl, o("example-title").textContent = a("Your video", "你的视频"), sessionStorage.removeItem(ye), sessionStorage.removeItem("seedance:video:active-model"), q(a("Your video is ready. Download it or continue in the workspace.", "视频已生成，可下载或进入工作台继续创作。"));
		} catch (e) {
			if (P || e.name === "AbortError") return;
			je(e.credits), Te.stop({ clearSaved: !(!e.terminal && e.status !== 404 && e.code !== "INVALID_VIDEO_TASK" && R) }), ["FREE_BUDGET_EXCEEDED", "NETWORK_FREE_BUDGET_EXCEEDED"].includes(e.code) && (ue = !0), e.code === "AUTH_REQUIRED" && window.dispatchEvent(new CustomEvent("seedance:home-auth", { detail: { mode: "login" } })), (e.terminal || e.status === 404 || e.code === "INVALID_VIDEO_TASK") && (sessionStorage.removeItem(ye), R = "", B = !1), D.hidden = !0, R ? (o("resume").hidden = !1, q(a("Your task is saved. Continue checking or open the workspace.", "任务已保存，可继续查看进度或进入工作台。"))) : (ne.hidden = !1, E.hidden = !1, Q(se), q(e.message || a("Please try again.", "请重试。"), !0));
		} finally {
			N = !1, ie = "", !z && !R && Q(se), Z(), P || Me();
		}
	}
	K(s, "submit", (e) => {
		if (e.preventDefault(), T.disabled) return;
		let t = ke();
		if (t === "auth") {
			window.dispatchEvent(new CustomEvent("seedance:home-auth", { detail: { mode: "register" } }));
			return;
		}
		if (M === "frames" && w.files.length > 1 && d.value === "1080p") {
			q(a("1080P enhanced output supports a first frame only. Remove the last frame or choose 768P.", "1080P 增强输出仅支持首帧。请移除尾帧或选择 768P。"), !0), d.focus();
			return;
		}
		if (t === "buy") {
			window.dispatchEvent(new CustomEvent("seedance:home-buy", { detail: {
				requiredCredits: J(),
				availableCredits: Oe()
			} }));
			return;
		}
		if (f.validate()) {
			if (M === "reference" && (!j.length || j.length > Y())) {
				q(j.length ? X() : a("Please add a reference image.", "请先添加参考图片。"), !0), (j.length ? b.querySelector("button") : o("choose"))?.focus();
				return;
			}
			if (M === "frames" && !w.valid) {
				q(a("Please add a first-frame image.", "请先添加首帧图片。"), !0), w.root.querySelector("[data-frame-choose=\"first\"]").focus();
				return;
			}
			Te.prepareNotifications(), R = "", Re("", t === "paid-generate");
		}
	});
	let ze = () => {
		F = !0, Z();
	};
	K(c, "input", ze), K(l, "change", ze), K(u, "change", ze), K(d, "change", ze), K(_, "change", () => {
		Pe([..._.files || []]), _.value = "";
	}), K(o("choose"), "click", () => _.click()), K(b, "click", (e) => {
		let t = e.target.closest("[data-home-remove-reference]");
		if (!t || N || B || H) return;
		let n = Number(t.dataset.homeRemoveReference);
		Number.isInteger(n) && j[n] && h.beforeRemove(n) && (URL.revokeObjectURL(j[n].url), j.splice(n, 1), F = !0, Ne(), Z());
	}), K(o("resume"), "click", () => {
		Te.prepareNotifications(), o("resume").hidden = !0, Re(R);
	}), e.querySelectorAll("[data-home-mode]").forEach((e) => K(e, "click", () => {
		M = e.dataset.homeMode, ze();
	})), K(E, "ended", () => {
		!N && !B && !z && !P && Q((se + 1) % ft.length);
	}), K(o("try"), "click", () => Q(se, !0)), e.querySelectorAll("[data-home-example-dot]").forEach((e) => {
		K(e, "click", () => {
			z || Q(Number(e.dataset.homeExampleDot));
		});
	}), document.querySelectorAll("[data-home-focus]").forEach((t) => K(t, "click", (t) => {
		t.preventDefault(), e.scrollIntoView({
			behavior: "smooth",
			block: "start"
		}), !N && !B && c.focus({ preventScroll: !0 });
	})), K(e, "paste", (e) => {
		if (M === "text" || N || B || H) return;
		let t = [...e.clipboardData?.files || []].filter((e) => e.type.startsWith("image/"));
		t.length && (M === "frames" ? w.paste(t) : Pe(t)) && e.preventDefault();
	});
	let $ = Se({
		consume: !1,
		maxAgeMs: 864e5
	}).then((e) => {
		if (!e || P || F) return;
		c.value = e.prompt, l.value = String(e.duration), d.value = e.resolution, u.value = e.aspectRatio, M = e.mode, m.choice = e.optimizePrompt;
		let t = e.files ?? (e.file ? [e.file] : []);
		M === "frames" ? w.setFiles(t) : t.length && !Pe(t, { restoring: !0 }) && (Ce = !0), Z();
	}).catch(() => {
		Ce = !0, q(a("Could not restore your draft. Please reselect your reference images.", "无法恢复草稿，请重新选择参考图。"), !0);
	});
	be = $, Q(0), Z(), Me(), $.then(() => {
		let e = sessionStorage.getItem(ye);
		e && !P && (R = e, Re(e));
	});
	let Be = () => {
		h.destroy(), f.destroy(), w.destroy(), C.remove(), x.textContent = S, m.destroy(), P = !0, oe?.abort(), Te.destroy(), me++, he?.abort(), clearTimeout(_e), j.forEach((e) => URL.revokeObjectURL(e.url)), Ee.forEach((e) => e());
	};
	return K(window, "pagehide", Be), Be;
}
if (typeof document < "u") {
	We();
	let e = pt();
	window.addEventListener("pageshow", (t) => {
		t.persisted && (e(), e = pt());
	});
}
//#endregion
export { ft as HOME_VIDEO_EXAMPLES, pt as initializeHomeVideo };
