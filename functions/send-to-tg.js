export async function onRequestPost(context) {
  try {
    const { env, request } = context;
    const formData = await request.formData();
    const photoBlob = formData.get('photo');
    const infoText = formData.get('info');

    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const country = request.headers.get('cf-ipcountry') || 'unknown';
    const fullCaption = `${infoText}\n🌐 IP: ${ip}\n📍 Location: ${country}`;

    let response;

    if (photoBlob) {
      const tgFormData = new FormData();
      tgFormData.append('chat_id', env.TG_CHAT_ID);
      tgFormData.append('photo', photoBlob, 'photo.jpg');
      tgFormData.append('caption', fullCaption);
      
      response = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendPhoto`, {
        method: 'POST',
        body: tgFormData
      });
    } else {
      response = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TG_CHAT_ID,
          text: fullCaption
        })
      });
    }

    return new Response(await response.text(), { status: response.status });

  } catch (err) {
    return new Response(err.message, { status: 500 });
  }
}
