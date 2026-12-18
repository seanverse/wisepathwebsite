const demo = document.querySelector('#demo');
const contacts = {
    advisor: ['联系企业顾问', '了解 AI 转型咨询、智能体定制或产品演示。', '请告诉我们您的行业和希望改善的业务环节。'],
    consulting: ['预约 AI 转型咨询', '与顾问一起梳理业务瓶颈、优先场景和项目投入。', '请告知您关注的经营指标和方便沟通的时间。'],
    business: ['业务合作', '洽谈企业项目、产品集成与行业合作。', '请简要介绍您的企业和合作方向。'],
    support: ['客户服务', '如需产品使用或技术支持，请注明产品名称和遇到的问题。', '可附上已隐去敏感信息的截图。'],
    error: ['网站故障反馈', '请提供无法访问的页面网址和发生时间。', '请勿附带密码或其他敏感信息。']
};
const topics = {
    wiseagentharness: '从专家经验提炼到岗位智能体发布，了解企业如何统一开发和管理 AI 应用。',
    wisecoach: '体验销售实战陪练、客户对话分析与服务质检，了解如何复制优秀销售经验。',
    fintaxoneai: '了解出口智能制单、跨单证核对与业财税核算如何协同运转。'
};
const copyEmail = demo.querySelector('#demo-copy');
const writeEmail = demo.querySelector('#demo-write');
const qr = demo.querySelector('.demo-body img');
let address;

demo.querySelector('.demo-head button').onclick = () => demo.close();
demo.onclick = event => {
    if (event.target === demo) demo.close();
};
copyEmail.onclick = async () => {
    try {
        await navigator.clipboard.writeText(address);
        copyEmail.textContent = '邮箱已复制';
    } catch {
        window.prompt('浏览器未允许自动复制，请手动复制邮箱', address);
    }
};

function openContact(button) {
    const kind = button.dataset.contact;
    const article = button.closest('.products article');
    const [title, topic, hint] = article
        ? ['预约 ' + article.querySelector('.eyebrow').textContent + ' 演示', topics[article.id], '告知您关注的场景和方便演示的时间。']
        : contacts[kind];
    const support = kind === 'support';
    const mailOnly = support || kind === 'error';
    address = atob(button.dataset.mail || document.querySelector('[data-contact="business"]').dataset.mail);
    const query = button.dataset.query || '?subject=' + encodeURIComponent(title);
    demo.querySelector('#demo-title').textContent = title;
    demo.querySelector('#demo-topic').textContent = topic;
    demo.querySelector('#demo-hint').textContent = hint;
    demo.querySelector('strong').textContent = mailOnly
        ? (support ? '扫码或发送邮件联系客户服务' : '邮件反馈') : '微信扫码联系顾问';
    if (qr) {
        qr.src = support ? 'assets/images/support-qr.svg' : 'assets/images/wisepath_bd.jpg';
        qr.alt = support ? '客户服务邮件二维码' : '般若云业务顾问微信二维码';
    }
    writeEmail.textContent = article || kind === 'consulting' ? '用邮件预约' : '发送邮件';
    writeEmail.onclick = () => { location.href = 'mailto:' + address + query; };
    copyEmail.textContent = '复制邮箱';
    demo.showModal();
}

document.querySelectorAll('[data-contact], .products .primary[data-mail]').forEach(button => {
    const canvas = button.querySelector('canvas');
    if (canvas) {
        const address = atob(button.dataset.mail);
        const ctx = canvas.getContext('2d');
        const font = '48px Arial, sans-serif';
        ctx.font = font;
        canvas.width = Math.ceil(ctx.measureText(address).width) + 4;
        canvas.height = 65;
        ctx.font = font;
        ctx.fillStyle = getComputedStyle(button).color;
        ctx.fillText(address, 2, 49);
    }
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', 'demo');
    button.addEventListener('click', () => openContact(button));
});

if (location.hash === '#contact') {
    const support = document.querySelector('#contact');
    if (support) openContact(support);
}
