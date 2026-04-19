import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Check, ChevronDown, Share2, Calendar, MessageSquare,
  Bell, BellOff, AlertCircle, X, RefreshCw, Circle,
} from "lucide-react";
import { supabase, TABLE, ROW_ID } from "./supabase";

// -------- データ ----------------------------------------------------
const PHASES = [
  { id: "p1", title: "報告・挨拶", period: "今すぐ〜1ヶ月", items: [
    "自分の両親への正式な報告",
    "相手の両親への挨拶の日程調整・手土産準備",
    "相手の親への挨拶実施",
    "兄弟姉妹・祖父母への報告",
    "職場上司への報告",
    "沖縄挙式について両家の了解を得る",
  ]},
  { id: "p2", title: "顔合わせ", period: "1〜3ヶ月", items: [
    "結納 or 顔合わせ食事会の方針決定",
    "会場予約(両家の中間地点の料亭・ホテル個室)",
    "婚約指輪(必要な場合)",
  ]},
  { id: "p3", title: "全体方針の決定", period: "方針フェーズ", items: [
    "入籍日の決定",
    "招待人数の確定(親族のみ10〜20名/友人含め30〜40名)",
    "挙式スタイル(チャペル/ビーチ/ガーデン/琉球古民家)",
    "開催時期(台風・梅雨を避ける/3〜4月、11月推奨)",
    "ゲストの旅費・宿泊費負担方針",
    "全体予算の設定",
    "ハネムーン/ファミリームーンの方針",
    "プロデュース会社を使うか/会場直接契約か",
  ]},
  { id: "p4", title: "会場選び", period: "式の6〜12ヶ月前", items: [
    "希望エリアの絞り込み(本島北部/中部/南部/石垣・宮古)",
    "プロデュース会社への相談・資料請求",
    "オンライン相談会・リモート下見",
    "現地下見旅行(可能であれば)",
    "見積もり比較",
    "天候不良時の代替プラン・キャンセル条件の確認",
    "契約・日取り確定",
  ]},
  { id: "p5", title: "ゲスト招待・旅程調整", period: "3〜6ヶ月前", items: [
    "招待客リストの確定",
    "事前口頭案内(航空券確保のため早め)",
    "招待状の発送(4ヶ月前目安)",
    "ゲスト向け旅程案内の作成",
    "ゲストの航空券・宿泊を手配するか/各自手配にするか決定",
    "団体割引・グループ予約の活用検討",
    "空港送迎・会場送迎バスの手配",
    "出欠確認・最終人数の把握",
  ]},
  { id: "p6", title: "式の中身づくり", period: "3〜6ヶ月前", groups: [
    { title: "衣装", items: [
      "ウェディングドレス(ビーチ挙式なら風・砂対策)",
      "タキシード or かりゆしウェア風リゾートスタイル",
      "親族の服装アドバイス(かりゆしウェア可のケース)",
      "ヘアメイク・リハーサル",
      "衣装・小物の現地事前発送手配",
    ]},
    { title: "演出・装飾", items: [
      "BGM選定",
      "装花(ブーゲンビリア/プルメリア/月桃など沖縄花材)",
      "ウェディングケーキ",
      "引き出物の方針(沖縄色 or 地元色)",
      "プチギフト(ちんすこう・紅芋・シークワーサー系)",
    ]},
    { title: "映像・記録", items: [
      "前撮り(沖縄前撮り or 地元で和装)",
      "当日撮影(ビーチフォト追加検討)",
      "プロフィールムービー",
      "両家分の過去写真収集",
    ]},
    { title: "進行", items: [
      "挙式プログラム確定",
      "両家代表挨拶のみにするか検討",
      "受付係の依頼",
      "両親への記念品",
      "花嫁の手紙/新郎謝辞",
    ]},
  ]},
  { id: "p7", title: "前後のイベント設計", period: "3〜6ヶ月前", items: [
    "前夜祭/ウェルカムディナー会場予約",
    "アフターパーティー/翌日観光の企画",
    "ゲスト向け観光しおり作成",
    "両家合同食事会の設計",
  ]},
  { id: "p8", title: "入籍手続き", period: "入籍日周辺", items: [
    "婚姻届の入手",
    "新本籍地の決定",
    "証人2名の署名依頼",
    "戸籍謄本の取得(必要に応じて)",
    "本人確認書類の準備",
    "婚姻届の提出",
    "婚姻届受理証明書・新しい戸籍謄本の取得",
  ]},
  { id: "p9", title: "名義変更", period: "入籍後速やかに", items: [
    "マイナンバーカード(氏名変更)",
    "運転免許証",
    "健康保険証",
    "年金",
    "パスポート(ハネムーン海外なら新姓で統一推奨)",
    "銀行口座(全口座)",
    "クレジットカード",
    "証券口座・iDeCo・NISA",
    "生命保険・医療保険",
    "自動車保険・車検証・自動車税(車所有の場合)",
    "会社への書類提出(氏名・扶養・緊急連絡先)",
    "携帯電話の契約者名義",
    "公共料金の契約者名義",
    "サブスクリプション各種",
    "賃貸契約書の名義変更",
    "火災保険の名義変更",
    "印鑑登録(新姓の実印を作る場合)",
  ]},
  { id: "p10", title: "家計・生活の再設計", period: "入籍後", items: [
    "家計管理方針の見直し(共同口座/分担ルール)",
    "保険の見直し(受取人変更・死亡保障)",
    "配偶者の扶養に入れるか/共働きを続けるかの検討",
    "緊急連絡先の更新",
    "相続・遺言に関する初期の話し合い",
  ]},
  { id: "p11", title: "ハネムーン準備", period: "式の2〜3ヶ月前", items: [
    "行き先・日程の決定",
    "パスポート確認(新姓で統一推奨)",
    "航空券・宿泊予約",
    "旅行保険",
    "Wi-Fi/eSIM手配",
    "会社への休暇申請",
  ]},
  { id: "p12", title: "直前〜当日", period: "1ヶ月前〜当日", items: [
    "最終人数確定・会場へ連絡",
    "最終支払い",
    "衣装・小物の現地発送",
    "ブライダルエステ・ネイル",
    "台風情報・代替プラン確認",
    "心づけ・お礼の封筒準備",
    "自身の航空券・宿泊予約(前乗り推奨)",
    "ゲストへの最終リマインド",
    "親族控室・席次の最終確認",
  ]},
];

// -------- インデックス ------------------------------------------------
const ITEM_INDEX = {};
PHASES.forEach((phase) => {
  if (phase.items) {
    phase.items.forEach((text, i) => {
      ITEM_INDEX[`${phase.id}-${i}`] = { text, phaseId: phase.id, phaseTitle: phase.title };
    });
  }
  if (phase.groups) {
    phase.groups.forEach((g, gi) => {
      g.items.forEach((text, i) => {
        ITEM_INDEX[`${phase.id}-g${gi}-${i}`] = {
          text, phaseId: phase.id, phaseTitle: phase.title, groupTitle: g.title,
        };
      });
    });
  }
});
const ALL_ITEM_IDS = Object.keys(ITEM_INDEX);

const DUAL_ITEMS = new Set(["p1-0", "p1-3", "p1-4", "p11-1", "p11-5"]);

// -------- ユーティリティ ----------------------------------------------
function todayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
function daysUntil(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + "T00:00:00");
  return Math.round((d - todayStart()) / 86400000);
}
function formatDateMD(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + "T00:00:00");
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
function isDualComplete(item) { return !!item.s && !!item.a; }
function isItemVisible(item, filterMode, isDual) {
  const complete = isDual ? isDualComplete(item) : !!item.checked;
  if (filterMode === "incomplete") return !complete;
  if (filterMode === "withDeadline") return !!item.deadline && !complete;
  return true;
}

// =====================================================================
// メインコンポーネント
// =====================================================================
export default function App() {
  const [items, setItems] = useState({});
  const [settings, setSettings] = useState({ notificationsEnabled: false, lastNotifDate: null });
  const [openPhases, setOpenPhases] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [filterMode, setFilterMode] = useState("all");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [copied, setCopied] = useState(false);
  const [alertBannerOpen, setAlertBannerOpen] = useState(false);
  const saveTimeoutRef = useRef(null);
  const expandedIdRef = useRef(null);
  const lastSavedAtRef = useRef(null);

  // 最新の expandedId を ref に
  useEffect(() => { expandedIdRef.current = expandedId; }, [expandedId]);

  // 初回ロード + リアルタイム購読
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const { data, error } = await supabase
          .from(TABLE)
          .select("*")
          .eq("id", ROW_ID)
          .maybeSingle();
        if (error) throw error;
        if (!mounted) return;
        if (data) {
          setItems(data.items || {});
          setSettings(data.settings || { notificationsEnabled: false });
          setLastSync(data.updated_at || null);
        }
      } catch (e) {
        console.error("Load error:", e);
      }

      const init = {};
      PHASES.forEach((p, i) => (init[p.id] = i === 0));
      setOpenPhases(init);
      setLoading(false);
    })();

    // リアルタイム購読
    const channel = supabase
      .channel("wedding-checklist-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: TABLE, filter: `id=eq.${ROW_ID}` },
        (payload) => {
          const newRow = payload.new;
          if (!newRow) return;
          // 自分自身の保存のエコーは無視
          if (newRow.updated_at === lastSavedAtRef.current) return;
          // 編集中は上書きしない
          if (expandedIdRef.current) return;
          setItems(newRow.items || {});
          setSettings(newRow.settings || { notificationsEnabled: false });
          setLastSync(newRow.updated_at || null);
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  // 保存(debounce)
  const saveState = (newItems, newSettings) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(async () => {
      setSyncing(true);
      const nowIso = new Date().toISOString();
      try {
        const { error } = await supabase
          .from(TABLE)
          .upsert({
            id: ROW_ID,
            items: newItems,
            settings: newSettings,
            updated_at: nowIso,
          });
        if (error) throw error;
        lastSavedAtRef.current = nowIso;
        setLastSync(nowIso);
      } catch (e) {
        console.error("Save error:", e);
      }
      setTimeout(() => setSyncing(false), 400);
    }, 400);
  };

  const updateItem = (id, patch) => {
    const cur = items[id] || {};
    const next = { ...cur, ...patch };
    const dual = DUAL_ITEMS.has(id);
    const isEmpty = dual
      ? !next.s && !next.a && !next.deadline && !next.memo && (next.alertDays == null || next.alertDays === 7)
      : !next.checked && !next.deadline && !next.memo && (next.alertDays == null || next.alertDays === 7);
    let newItems;
    if (isEmpty) {
      newItems = { ...items };
      delete newItems[id];
    } else {
      newItems = { ...items, [id]: next };
    }
    setItems(newItems);
    saveState(newItems, settings);
  };

  const toggleCheck = (id) => updateItem(id, { checked: !items[id]?.checked });
  const toggleDual = (id, who) => updateItem(id, { [who]: !items[id]?.[who] });
  const togglePhase = (id) => setOpenPhases(p => ({ ...p, [id]: !p[id] }));
  const toggleExpanded = (id) => setExpandedId(cur => cur === id ? null : id);

  // 期限超過・間近
  const upcomingList = useMemo(() => {
    const list = [];
    ALL_ITEM_IDS.forEach(id => {
      const item = items[id];
      if (!item || (DUAL_ITEMS.has(id) ? isDualComplete(item) : item.checked) || !item.deadline) return;
      const days = daysUntil(item.deadline);
      const threshold = item.alertDays ?? 7;
      if (days !== null && days <= threshold) {
        list.push({ id, days, ...ITEM_INDEX[id] });
      }
    });
    list.sort((a, b) => a.days - b.days);
    return list;
  }, [items]);

  // バナー自動展開(超過あり時)
  useEffect(() => {
    if (upcomingList.some(u => u.days < 0)) setAlertBannerOpen(true);
  }, [upcomingList]);

  // ブラウザ通知(1日1回)
  useEffect(() => {
    if (loading) return;
    if (!settings.notificationsEnabled) return;
    if (typeof Notification === "undefined") return;
    if (Notification.permission !== "granted") return;
    if (upcomingList.length === 0) return;
    const today = new Date().toDateString();
    if (settings.lastNotifDate === today) return;

    try {
      const overdue = upcomingList.filter(x => x.days < 0).length;
      const upcoming = upcomingList.filter(x => x.days >= 0).length;
      let body = "";
      if (overdue > 0) body += `期限超過${overdue}件 `;
      if (upcoming > 0) body += `直近${upcoming}件 `;
      body += `· ${upcomingList[0].text}`;
      new Notification("結婚準備チェック", { body });
      const newSettings = { ...settings, lastNotifDate: today };
      setSettings(newSettings);
      saveState(items, newSettings);
    } catch (e) {}
  }, [loading, upcomingList, settings]);

  const requestNotif = async () => {
    if (typeof Notification === "undefined") {
      alert("このブラウザは通知に対応していません。画面上のアラートをご活用ください。");
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        const newSettings = { ...settings, notificationsEnabled: true, lastNotifDate: null };
        setSettings(newSettings);
        saveState(items, newSettings);
        try { new Notification("結婚準備チェック", { body: "通知を有効にしました" }); } catch (e) {}
      } else {
        alert("通知が許可されませんでした。ブラウザ設定から変更できます。");
      }
    } catch (e) {}
  };

  const disableNotif = () => {
    const newSettings = { ...settings, notificationsEnabled: false };
    setSettings(newSettings);
    saveState(items, newSettings);
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: "結婚準備チェックリスト", url }); return; } catch (e) {}
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {}
  };

  const total = ALL_ITEM_IDS.length;
  const done = ALL_ITEM_IDS.filter(id => {
    const item = items[id];
    return item && (DUAL_ITEMS.has(id) ? isDualComplete(item) : item.checked);
  }).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  const isComplete = (id) => {
    const item = items[id];
    return item && (DUAL_ITEMS.has(id) ? isDualComplete(item) : item.checked);
  };
  const phaseStats = (phase) => {
    let t = 0, d = 0;
    if (phase.items) phase.items.forEach((_, i) => { t++; if (isComplete(`${phase.id}-${i}`)) d++; });
    if (phase.groups) phase.groups.forEach((g, gi) => g.items.forEach((_, i) => {
      t++; if (isComplete(`${phase.id}-g${gi}-${i}`)) d++;
    }));
    return { total: t, done: d, pct: t ? Math.round(d/t*100) : 0 };
  };

  const phaseHasVisible = (phase) => {
    if (filterMode === "all") return true;
    if (phase.items) {
      for (let i = 0; i < phase.items.length; i++) {
        const id = `${phase.id}-${i}`;
        if (isItemVisible(items[id] || {}, filterMode, DUAL_ITEMS.has(id))) return true;
      }
    }
    if (phase.groups) {
      for (let gi = 0; gi < phase.groups.length; gi++) {
        const g = phase.groups[gi];
        for (let i = 0; i < g.items.length; i++) {
          const id = `${phase.id}-g${gi}-${i}`;
          if (isItemVisible(items[id] || {}, filterMode, DUAL_ITEMS.has(id))) return true;
        }
      }
    }
    return false;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#FAFAF7", fontFamily: "'Noto Sans JP', sans-serif" }}>
        <div className="text-stone-400 text-xs tracking-[0.3em]">LOADING...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20" style={{
      backgroundColor: "#FAFAF7",
      fontFamily: "'Noto Sans JP', sans-serif",
      color: "#1C1917",
    }}>
      {/* ---- スティッキー上部 ---- */}
      <div className="sticky top-0 z-30 backdrop-blur-md bg-[#FAFAF7]/85 border-b border-stone-200/60">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="text-[10px] tracking-[0.25em] text-stone-500"
              style={{ fontFamily: "'Shippori Mincho B1', serif" }}>
              OKINAWA
            </div>
            <div className="text-sm tabular-nums text-stone-700">
              <span className="font-medium">{done}</span>
              <span className="text-stone-400">/{total}</span>
              <span className="text-stone-500 ml-2">{pct}%</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {syncing ? (
              <RefreshCw className="w-3.5 h-3.5 text-stone-400 animate-spin mr-1" />
            ) : (
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1" />
            )}
            <button onClick={handleShare}
              className="p-2.5 -mr-2 text-stone-700 active:bg-stone-200/80 rounded"
              aria-label="共有">
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="h-[2px] bg-stone-200 w-full overflow-hidden">
          <div className="h-full bg-stone-800 transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* ---- ヒーロー ---- */}
      <div className="max-w-2xl mx-auto px-5 pt-8 pb-5">
        <div className="text-[10px] tracking-[0.3em] text-stone-500 mb-3">
          WEDDING CHECKLIST
        </div>
        <h1 className="text-[32px] mb-3 leading-[1.15]"
          style={{ fontFamily: "'Shippori Mincho B1', serif", fontWeight: 400 }}>
          結婚準備
          <br />
          <span className="text-stone-400">チェックリスト</span>
        </h1>
        <p className="text-stone-600 text-[13px] leading-relaxed">
          ブックマークして、お二人で同じリンクから開いてください。
        </p>
        {copied && (
          <div className="mt-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2">
            リンクをコピーしました
          </div>
        )}
      </div>

      {/* ---- アラートバナー ---- */}
      {upcomingList.length > 0 && (
        <div className="max-w-2xl mx-auto px-5 mb-5">
          <div className="border border-stone-300 bg-white">
            <button
              onClick={() => setAlertBannerOpen(v => !v)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 active:bg-stone-50"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertCircle className={`w-4 h-4 shrink-0 ${
                  upcomingList.some(u => u.days < 0) ? "text-red-600" : "text-stone-700"
                }`} />
                <div className="text-[13px] min-w-0 flex items-center gap-2 flex-wrap">
                  <span className="text-stone-900 font-medium">期限が近い項目</span>
                  <span className="text-stone-500">{upcomingList.length}件</span>
                  {upcomingList.some(u => u.days < 0) && (
                    <span className="text-red-600 text-xs">
                      (超過{upcomingList.filter(u => u.days < 0).length})
                    </span>
                  )}
                </div>
              </div>
              <ChevronDown className={`w-4 h-4 text-stone-400 transition-transform shrink-0 ${
                alertBannerOpen ? "rotate-180" : ""
              }`} />
            </button>
            {alertBannerOpen && (
              <div className="border-t border-stone-200">
                {upcomingList.slice(0, 8).map(u => (
                  <button
                    key={u.id}
                    onClick={() => {
                      setOpenPhases(p => ({ ...p, [u.phaseId]: true }));
                      setExpandedId(u.id);
                      setTimeout(() => {
                        const el = document.getElementById(`item-${u.id}`);
                        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                      }, 100);
                    }}
                    className="w-full px-4 py-2.5 border-b border-stone-100 last:border-0 flex items-center gap-3 text-left active:bg-stone-50"
                  >
                    <div className="text-[11px] tabular-nums w-16 shrink-0">
                      {u.days < 0
                        ? <span className="text-red-600 font-medium">{Math.abs(u.days)}日超過</span>
                        : u.days === 0
                        ? <span className="text-red-600 font-medium">本日</span>
                        : <span className="text-amber-700">あと{u.days}日</span>}
                    </div>
                    <div className="text-[13px] text-stone-800 truncate flex-1">{u.text}</div>
                  </button>
                ))}
                {upcomingList.length > 8 && (
                  <div className="px-4 py-2 text-[11px] text-stone-500 text-center border-t border-stone-100">
                    ほか{upcomingList.length - 8}件
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ---- 通知設定 ---- */}
      <div className="max-w-2xl mx-auto px-5 mb-3">
        <div className="flex items-center justify-between py-2 px-3 bg-stone-100/70 text-[12px]">
          <div className="flex items-center gap-2 text-stone-600">
            {settings.notificationsEnabled
              ? <Bell className="w-3.5 h-3.5" />
              : <BellOff className="w-3.5 h-3.5" />}
            <span>ブラウザ通知 {settings.notificationsEnabled ? "オン" : "オフ"}</span>
          </div>
          {settings.notificationsEnabled ? (
            <button onClick={disableNotif} className="text-stone-500 underline text-[11px]">
              オフにする
            </button>
          ) : (
            <button onClick={requestNotif}
              className="bg-stone-900 text-white px-3 py-1 text-[11px] tracking-wider">
              有効にする
            </button>
          )}
        </div>
      </div>

      {/* ---- フィルタータブ ---- */}
      <div className="max-w-2xl mx-auto px-5 mb-1">
        <div className="flex gap-1 text-xs border-b border-stone-200">
          {[
            { key: "all", label: "すべて" },
            { key: "incomplete", label: "未完了" },
            { key: "withDeadline", label: "期限あり" },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilterMode(f.key)}
              className={`px-4 py-2.5 tracking-wider transition-colors -mb-[1px] ${
                filterMode === f.key
                  ? "text-stone-900 border-b-2 border-stone-900 font-medium"
                  : "text-stone-400 border-b-2 border-transparent"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ---- フェーズ ---- */}
      <div className="max-w-2xl mx-auto px-5">
        {PHASES.map((phase, idx) => {
          if (!phaseHasVisible(phase)) return null;
          const stats = phaseStats(phase);
          const isOpen = !!openPhases[phase.id];

          return (
            <section key={phase.id} className="border-t border-stone-200 last:border-b">
              <button
                onClick={() => togglePhase(phase.id)}
                className="w-full py-4 flex items-start gap-3 text-left active:bg-stone-100/50 transition-colors touch-manipulation"
              >
                <div className="text-xs text-stone-400 tabular-nums w-6 pt-1"
                  style={{ fontFamily: "'Shippori Mincho B1', serif" }}>
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <h2 className={`text-[17px] ${
                      stats.done === stats.total ? "text-stone-400" : "text-stone-900"
                    }`} style={{ fontFamily: "'Shippori Mincho B1', serif", fontWeight: 500 }}>
                      {phase.title}
                    </h2>
                    <span className="text-[10px] text-stone-400 tracking-wider">{phase.period}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2.5">
                    <div className="h-[1px] bg-stone-200 flex-1 overflow-hidden">
                      <div className="h-full bg-stone-600 transition-all duration-500"
                        style={{ width: `${stats.pct}%` }} />
                    </div>
                    <div className="text-[11px] text-stone-500 tabular-nums whitespace-nowrap">
                      {stats.done}/{stats.total}
                    </div>
                  </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-stone-400 mt-1.5 transition-transform shrink-0 ${
                  isOpen ? "rotate-180" : ""
                }`} />
              </button>

              {isOpen && (
                <div className="pb-5 pl-9 pr-0">
                  {phase.items?.map((text, i) => {
                    const id = `${phase.id}-${i}`;
                    return (
                      <ChecklistRow
                        key={id} id={id} text={text}
                        item={items[id] || {}}
                        isExpanded={expandedId === id}
                        isDual={DUAL_ITEMS.has(id)}
                        onToggleCheck={() => toggleCheck(id)}
                        onToggleDual={(who) => toggleDual(id, who)}
                        onToggleExpand={() => toggleExpanded(id)}
                        onUpdate={(patch) => updateItem(id, patch)}
                        filterMode={filterMode}
                      />
                    );
                  })}
                  {phase.groups?.map((g, gi) => {
                    const groupIds = g.items.map((_, i) => `${phase.id}-g${gi}-${i}`);
                    const anyVisible = groupIds.some(id => isItemVisible(items[id] || {}, filterMode, DUAL_ITEMS.has(id)));
                    if (!anyVisible) return null;
                    return (
                      <div key={gi} className="mt-4 first:mt-0">
                        <div className="text-[10px] tracking-[0.2em] text-stone-500 mb-1.5 pb-1 border-b border-stone-100">
                          {g.title}
                        </div>
                        {g.items.map((text, i) => {
                          const id = `${phase.id}-g${gi}-${i}`;
                          return (
                            <ChecklistRow
                              key={id} id={id} text={text}
                              item={items[id] || {}}
                              isExpanded={expandedId === id}
                              isDual={DUAL_ITEMS.has(id)}
                              onToggleCheck={() => toggleCheck(id)}
                              onToggleDual={(who) => toggleDual(id, who)}
                              onToggleExpand={() => toggleExpanded(id)}
                              onUpdate={(patch) => updateItem(id, patch)}
                              filterMode={filterMode}
                            />
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* ---- 完了メッセージ ---- */}
      {pct === 100 && (
        <div className="max-w-2xl mx-auto px-5 mt-12">
          <div className="py-10 text-center border border-stone-200 bg-white">
            <div className="text-2xl mb-2"
              style={{ fontFamily: "'Shippori Mincho B1', serif" }}>
              — 準備完了 —
            </div>
            <div className="text-stone-500 text-sm">素敵な一日になりますように。</div>
          </div>
        </div>
      )}

      {/* ---- フッター ---- */}
      <footer className="max-w-2xl mx-auto px-5 mt-16 pt-6 border-t border-stone-200 text-center">
        <div className="text-[10px] text-stone-400 tracking-[0.3em] mb-2"
          style={{ fontFamily: "'Shippori Mincho B1', serif" }}>
          二人で、一歩ずつ。
        </div>
        <div className="text-[10px] text-stone-400">
          最終同期: {lastSync ? new Date(lastSync).toLocaleString("ja-JP", {
            month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit"
          }) : "未同期"}
        </div>
      </footer>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        input[type="date"], textarea, select {
          font-family: 'Noto Sans JP', sans-serif;
        }
        input, select, textarea {
          font-size: 16px;
        }
      `}</style>
    </div>
  );
}

// =====================================================================
// チェックリスト行
// =====================================================================
function ChecklistRow({ id, text, item, isExpanded, isDual, onToggleCheck, onToggleDual, onToggleExpand, onUpdate, filterMode }) {
  const [memoDraft, setMemoDraft] = useState(item.memo || "");
  const memoTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isExpanded) setMemoDraft(item.memo || "");
  }, [isExpanded, item.memo]);

  const handleMemoChange = (val) => {
    setMemoDraft(val);
    if (memoTimeoutRef.current) clearTimeout(memoTimeoutRef.current);
    memoTimeoutRef.current = setTimeout(() => {
      onUpdate({ memo: val || null });
    }, 500);
  };

  if (!isItemVisible(item, filterMode, isDual)) return null;

  const isChecked = isDual ? isDualComplete(item) : !!item.checked;
  const deadlineDays = item.deadline ? daysUntil(item.deadline) : null;
  const threshold = item.alertDays ?? 7;
  const isUpcoming = !isChecked && deadlineDays !== null && deadlineDays <= threshold && deadlineDays >= 0;
  const isOverdue = !isChecked && deadlineDays !== null && deadlineDays < 0;

  return (
    <div id={`item-${id}`} className="border-b border-stone-100 last:border-b-0">
      <div className="flex items-start">
        {/* チェックボックス(大きめヒットエリア) */}
        {isDual ? (
          <div className="py-3 pl-1 pr-2 shrink-0 flex gap-1 items-center">
            {["s", "a"].map(who => (
              <button
                key={who}
                onClick={() => onToggleDual(who)}
                className="active:bg-stone-100/80 touch-manipulation"
                aria-label={`${who.toUpperCase()}の完了`}
              >
                <div className={`w-[22px] h-[22px] border flex items-center justify-center transition-all text-[10px] font-bold ${
                  item[who] ? "bg-stone-900 border-stone-900 text-white" : "bg-white border-stone-400 text-stone-400"
                }`}>
                  {who.toUpperCase()}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <button
            onClick={onToggleCheck}
            className="py-3 pl-1 pr-3 shrink-0 active:bg-stone-100/80 touch-manipulation"
            aria-label={isChecked ? "完了を解除" : "完了にする"}
          >
            <div className={`w-[22px] h-[22px] border flex items-center justify-center transition-all ${
              isChecked ? "bg-stone-900 border-stone-900" : "bg-white border-stone-400"
            }`}>
              {isChecked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
            </div>
          </button>
        )}

        {/* 本体 — タップで詳細展開 */}
        <button
          onClick={onToggleExpand}
          className="flex-1 py-3 pr-2 text-left min-w-0 active:bg-stone-100/50 touch-manipulation"
        >
          <div className={`text-[14px] leading-[1.55] ${
            isChecked ? "text-stone-400 line-through" : "text-stone-800"
          }`}>
            {text}
          </div>
          {(item.deadline || item.memo) && (
            <div className="mt-1 flex items-center gap-3 text-[11px] flex-wrap">
              {item.deadline && (
                <div className={`flex items-center gap-1 ${
                  isOverdue ? "text-red-600 font-medium"
                  : isUpcoming ? "text-amber-700"
                  : "text-stone-500"
                }`}>
                  <Calendar className="w-3 h-3" />
                  <span className="tabular-nums">{formatDateMD(item.deadline)}</span>
                  {!isChecked && deadlineDays !== null && (
                    <span className="tabular-nums">
                      {deadlineDays < 0 ? `${Math.abs(deadlineDays)}日超過`
                        : deadlineDays === 0 ? "本日"
                        : `あと${deadlineDays}日`}
                    </span>
                  )}
                </div>
              )}
              {item.memo && (
                <div className="flex items-center gap-1 text-stone-500 min-w-0 flex-1">
                  <MessageSquare className="w-3 h-3 shrink-0" />
                  <span className="truncate">{item.memo}</span>
                </div>
              )}
            </div>
          )}
        </button>
      </div>

      {/* 展開パネル */}
      {isExpanded && (
        <div className="pl-8 pr-1 pb-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white border border-stone-200 p-3.5 space-y-3.5">
            {/* 完了トグル */}
            {isDual ? (
              <div className="flex gap-2">
                {["s", "a"].map(who => (
                  <button
                    key={who}
                    onClick={() => onToggleDual(who)}
                    className={`flex-1 py-3 px-2 flex items-center justify-center gap-1.5 transition-all touch-manipulation ${
                      item[who]
                        ? "bg-stone-100 text-stone-600 border border-stone-300 active:bg-stone-200"
                        : "bg-stone-900 text-white active:bg-stone-700"
                    }`}
                  >
                    {item[who] ? (
                      <>
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                        <span className="text-sm tracking-wider">{who.toUpperCase()} 完了</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-3.5 h-3.5" />
                        <span className="text-sm tracking-wider">{who.toUpperCase()} 完了にする</span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <button
                onClick={onToggleCheck}
                className={`w-full py-3 px-4 flex items-center justify-center gap-2 transition-all touch-manipulation ${
                  isChecked
                    ? "bg-stone-100 text-stone-600 border border-stone-300 active:bg-stone-200"
                    : "bg-stone-900 text-white active:bg-stone-700"
                }`}
              >
                {isChecked ? (
                  <>
                    <Check className="w-4 h-4" strokeWidth={2.5} />
                    <span className="text-sm tracking-wider">完了済み · タップで解除</span>
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4" />
                    <span className="text-sm tracking-wider">完了にする</span>
                  </>
                )}
              </button>
            )}

            {/* 期限 */}
            <div>
              <label className="block text-[10px] tracking-[0.15em] text-stone-500 mb-1.5">期限</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={item.deadline || ""}
                  onChange={(e) => onUpdate({ deadline: e.target.value || null })}
                  className="flex-1 px-3 py-2.5 text-sm bg-white border border-stone-300 focus:border-stone-700 outline-none"
                />
                {item.deadline && (
                  <button
                    onClick={() => onUpdate({ deadline: null, alertDays: null })}
                    className="px-3 text-stone-500 border border-stone-300 active:bg-stone-100"
                    aria-label="期限を削除"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* アラート */}
            {item.deadline && (
              <div>
                <label className="block text-[10px] tracking-[0.15em] text-stone-500 mb-1.5">
                  アラート(何日前から警告表示するか)
                </label>
                <select
                  value={item.alertDays ?? 7}
                  onChange={(e) => onUpdate({ alertDays: parseInt(e.target.value) })}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-stone-300 focus:border-stone-700 outline-none"
                >
                  <option value={0}>当日のみ</option>
                  <option value={1}>1日前から</option>
                  <option value={3}>3日前から</option>
                  <option value={7}>1週間前から</option>
                  <option value={14}>2週間前から</option>
                  <option value={30}>1ヶ月前から</option>
                </select>
              </div>
            )}

            {/* メモ */}
            <div>
              <label className="block text-[10px] tracking-[0.15em] text-stone-500 mb-1.5">備考メモ</label>
              <textarea
                value={memoDraft}
                onChange={(e) => handleMemoChange(e.target.value)}
                placeholder="担当・予算・相談事項など自由に"
                rows={3}
                className="w-full px-3 py-2 text-sm bg-white border border-stone-300 focus:border-stone-700 outline-none resize-y leading-relaxed"
              />
            </div>

            <div className="flex justify-end pt-0.5">
              <button
                onClick={onToggleExpand}
                className="text-[11px] text-stone-500 px-3 py-1.5 tracking-wider"
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
