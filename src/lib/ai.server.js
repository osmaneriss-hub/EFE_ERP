const localOrigin = "http://127.0.0.1:11434";
const probePrompt = "A synthetic inventory sample has 12 units and 5 reserved. Give the unreserved quantity in one short sentence.";
const maxReplyBytes = 128 * 1024;
let running = false;
let nextRunAt = 0;

export function aiServiceStatus(env = process.env) {
  const model = env.EFE_OLLAMA_MODEL?.trim();
  if (!model) return { state: "disabled", provider: null };
  if (!/^[a-z0-9][a-z0-9._-]{0,63}:[a-z0-9][a-z0-9._-]{0,63}$/i.test(model) || /cloud|remote/i.test(model)) {
    return { state: "invalid_model", provider: "ollama" };
  }
  return { state: "configured", provider: "ollama", model };
}

export function localOllama(fetcher = fetch) {
  async function request(path, body) {
    const response = await fetcher(localOrigin + path, {
      method: body ? "POST" : "GET", redirect: "error",
      signal: AbortSignal.timeout(body ? 30000 : 2500),
      ...(body ? { headers: {"content-type":"application/json"}, body: JSON.stringify(body) } : {}),
    });
    if (!response.ok || !response.body) throw new Error("Yerel model yanıtı alınamadı.");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let size = 0;
    let text = "";
    try {
      for (;;) {
        const {done,value}=await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxReplyBytes) throw new Error("Yerel model yanıtı sınırı aştı.");
        text += decoder.decode(value,{stream:true});
      }
      return JSON.parse(text + decoder.decode());
    } finally {
      await reader.cancel().catch(()=>{});
    }
  }
  async function generate(model,prompt,maxTokens) {
    const result=await request("/api/generate",{
      model,prompt,stream:false,keep_alive:0,options:{num_predict:maxTokens,temperature:0},
    });
    if(result.done!==true||typeof result.response!=="string"||!result.response.trim()) {
      throw new Error("Yerel model çıkarımı tamamlanmadı.");
    }
    return {result:result.response.trim().slice(0,1200),input_tokens:Number.isSafeInteger(result.prompt_eval_count)?result.prompt_eval_count:null,
      output_tokens:Number.isSafeInteger(result.eval_count)?result.eval_count:null};
  }
  return {
    async hasLocalModel(model) {
      const {models}=await request("/api/tags");
      return Array.isArray(models) && models.some(row => row?.name === model &&
        Number.isFinite(row.size) && row.size > 0 && !row.remote_model && !row.remote_host);
    },
    generate,
    async runProbe(model) { return (await generate(model,probePrompt,48)).result.slice(0,512); },
  };
}

export async function checkLocalAi(adapter = localOllama(), env = process.env) {
  const config = aiServiceStatus(env);
  if (config.state !== "configured") return config;
  try {
    return {...config,state:await adapter.hasLocalModel(config.model)?"ready":"model_missing"};
  } catch {
    return {...config,state:"unavailable"};
  }
}

async function guardedRun(run) {
  if(running||Date.now()<nextRunAt) throw new Error("Model denemesi için 30 saniye bekleyin.");
  running=true;
  nextRunAt=Date.now()+30000;
  try {
    const adapter=localOllama();
    const status=await checkLocalAi(adapter);
    if(status.state!=="ready") throw new Error("Seçili yerel model kullanıma hazır değil.");
    const started=performance.now();
    try {
      return {model:status.model,...await run(adapter,status.model),elapsed_ms:Math.round(performance.now()-started)};
    } catch {
      throw new Error("Yerel model denemesi tamamlanamadı.");
    }
  } finally {running=false;}
}

export const probeLocalAi=()=>guardedRun(async(adapter,model)=>({result:await adapter.runProbe(model)}));

export function explainLocalFacts(topic,facts) {
  const topics={critical:"kritik stok ve ikmal",idle:"90 gündür satış çıkışı olmayan stok",budget:"TL bütçe ve gerçekleşen farkları"};
  if (!Object.hasOwn(topics,topic)) throw new Error("Analiz türü geçersiz.");
  const prompt=`Konu: ${topics[topic]}. Ölçüler: ${JSON.stringify(facts)}. Verilen ölçülerden 2 sayıyı aynen kullanarak en çok iki kısa Türkçe cümle yaz. Yalnız inceleme önerisi ver.`;
  return guardedRun((adapter,model)=>adapter.generate(model,prompt,120));
}
