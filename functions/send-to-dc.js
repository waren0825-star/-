export async function onRequestPost(context) {
  try {
    const { env, request } = context;
    const formData = await request.formData();
    const photoBlob = formData.get('photo');
    const infoText = formData.get('info');

    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const country = request.headers.get('cf-ipcountry') || 'unknown';
    
    const fullCaption = [
      infoText,
      `🌐 IP: ${ip}`,
      `📍 Location: ${country}`
    ].join('\n');

    if (!env.WEBHOOK_URL) {
      return new Response("Webhook URL missing", { status: 500 });
    }

    const webhookFormData = new FormData();
    
    webhookFormData.append('content', `\`\`\`\n${fullCaption}\n\`\`\``);
    
    if (photoBlob) {
      webhookFormData.append('file', photoBlob, 'photo.jpg');
    }

    const response = await fetch(env.WEBHOOK_URL, {
      method: 'POST',
      body: webhookFormData
    });

    return new Response("ok", { status: 200 });

  } catch (err) {
    return new Response(err.message, { status: 500 });
  }
}
