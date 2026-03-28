// Vercel Serverless Function — Gemini APIプロキシ
// 環境変数 GEMINI_API_KEY にAPIキーを設定

export default async function handler(req, res) {
  // CORS設定
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'APIキーが設定されていません' });

  const { query } = req.body;
  if (!query) return res.status(400).json({ error: '業種を入力してください' });

  // チームデータ
  const teamsInfo = `
チーム1「相続ワンストップチーム」: 相続発生→手続き→資産処分→片付けまで一気通貫
メンバー: 弁護士=山﨑大志, 行政書士=柴田駿, 司法書士=鈴木美穂, 生命保険=小野瀬顕, 不動産=武藤正和, 遺品整理=小池鉄平, 空き家買取=平塚肇
顧客フロー: 相続発生→山﨑(紛争)→柴田(手続き)→小野瀬(保険)→鈴木(登記)→武藤(売却)→小池(遺品整理)→平塚(空き家買取)
空きポジション: 税理士(最優先), 葬儀関係(高優先)

チーム2「住まいの買い替え・リノベチーム」: 物件購入→リフォーム→美装→入居まで
メンバー: マンション売買=岡崎良和, 注文住宅=川上玲美, リフォーム=田中剛, ハウスクリーニング=加藤貴博, 司法書士=鈴木美穂
顧客フロー: 家を買いたい→岡崎(物件探し)→鈴木(登記)→田中(リフォーム)→加藤(クリーニング)
空きポジション: インテリアコーディネーター(高優先), 引越し(推奨), 住宅ローンFP(推奨)

チーム3「店舗開業・集客チーム」: 飲食店・サロンの開業から集客まで丸ごと支援
メンバー: 飲食経営=安部大吾, 飲食HP=竹内はな, LINE構築=下澤一麻, デザイン=内川浩, 写真=糸矢武史, Canva=久米里佳, 印刷物=小桧山隆
顧客フロー: カフェ開業→安部(経営相談)→内川(ロゴ)→糸矢(写真)→竹内(HP)→小桧山(印刷)→下澤(LINE)→久米(SNS)
空きポジション: 食品EC/フードPD(最優先), 広告運用(高優先), 店舗設計(推奨)

チーム4「法人研修・組織開発チーム」: 企業の「人を育てる」ニーズを一括カバー
メンバー: 人事戦略=米田智一, マナー研修=府川文子, AI研修=大城芳樹, 研修映像=後藤昭人
顧客フロー: 社員教育強化→米田(適性診断)→府川(マナー研修)→大城(AI研修)→後藤(動画化)
空きポジション: 経営コンサル(最優先), 社労士(高優先), CSR/ESGコンサル(高優先)

チーム5「華やかイベント・セレモニーチーム」: 結婚式・企業パーティー・式典を彩るプロ集団
メンバー: ウエディング=山田宗弘, フォト=糸矢武史, ヘアメイク=髙橋可那子, 装花=山之内誠, MC=MC.Kaori, 歌手=冬月みぃな, ケータリング=安部大吾, ギフト菓子=荒井智晃
顧客フロー: 結婚式→山田(プラン)→山之内(装花)→髙橋(ヘアメイク)→糸矢(撮影)→MC.Kaori(司会)→冬月(歌唱)→安部(料理)→荒井(引き出物)
空きポジション: ドレス/衣装(推奨), ジュエリー(推奨)

チーム6「女性の自分磨き・トータルビューティーチーム」: 外見→内面→ライフスタイルまで丸ごと支援
メンバー: 美容師=髙橋可那子, スタイリスト=新谷芳彦, 補正下着=長澤良子, 色彩心理=山崎純代, 骨盤ケア=佐々木千恵美, アロマ=小塚友美, ハーブ=山田聖子, キネシオロジー=長澤紀子, ボディケア=せいのみわ
顧客フロー: 産後リスタート→佐々木(骨盤)→せいの(全身ケア)→長澤良子(補正下着)→髙橋(ヘア)→山崎(カラー診断)→新谷(ファッション)→小塚(アロマ)
空きポジション: ヨガ/ピラティス(高優先), ネイル/エステ(推奨)

チーム7「経営者の資産形成チーム」: 経営者の「守り」をワンストップで
メンバー: IFA=西野匡, 生命保険=小野瀬顕, 投資不動産=村田純一, 法務=山﨑大志, ゴルフ=小高駿介, ジュニアゴルフ=若林慶太
顧客フロー: 小高のゴルフ生徒(経営者)→小野瀬(保険見直し)→西野(資産運用)→村田(不動産投資)→山﨑(契約書)
空きポジション: 税理士(最優先), FP(推奨)

チーム8「ブランディング制作チーム」: 企業・個人の「見せ方」をトータル支援
メンバー: デザイン=内川浩, フォト=糸矢武史, PODCAST=トーマス, 印刷物=小桧山隆, 展示会ブース=小川真実, AI制作=大城芳樹, Canva=久米里佳
顧客フロー: ブランディング→内川(ロゴ)→糸矢(写真)→小桧山(パンフ印刷)→小川(展示会ブース)→大城(AI動画)→トーマス(PODCAST)
空きポジション: 映像制作(最優先), Web制作(高優先), コピーライター(推奨), PR/広報(推奨)`;

  const prompt = `あなたはBNIジャンヌチャプターのメンバーシップ委員のAIアシスタントです。

以下の8つのパワーチームがあります:
${teamsInfo}

ゲスト候補の業種: 「${query}」

以下のJSON形式で回答してください。JSONのみを出力し、他のテキストは不要です:
{
  "bestTeam": チームID(1-8の数字),
  "position": "このゲストがチーム内で担う役割名",
  "isVacancy": true/false(空きポジションに該当するか),
  "priority": "最優先/高優先/推奨/通常",
  "analysis": "なぜこのチームが最適かの分析（3-4文、日本語）。具体的にどのメンバーのお客さんがこのゲストのお客さんになるか、逆にこのゲストのお客さんがどのメンバーに流れるかを説明。",
  "pitch": "ビジター招待トーク（日本語、150-200文字）。「あなたが入ると○○さんと△△さんのお客さんが直接あなたのお客さんになります」という具体的な訴求。",
  "customerFlow": "このゲストを含めた新しい顧客フロー例（→で繋ぐ）",
  "secondTeam": チームID or null(サブチームがあれば),
  "secondReason": "サブチームの理由（あれば）"
}`;

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1024 }
        })
      }
    );

    if (!geminiRes.ok) {
      const err = await geminiRes.json();
      return res.status(500).json({ error: err.error?.message || 'Gemini API Error' });
    }

    const data = await geminiRes.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const jsonStr = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const result = JSON.parse(jsonStr);

    return res.status(200).json(result);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
