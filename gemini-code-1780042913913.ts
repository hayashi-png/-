import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { TrendingUp, Award, Calendar, Activity, RefreshCw, BookOpen, CheckCircle, XCircle, ChevronRight, HelpCircle, LayoutDashboard } from "lucide-react";

// ==========================================
// 1. 型定義 (Types)
// ==========================================
interface HistoryRecord {
  timestamp: number;
  accuracy: number;
  correctedCount: number;
  totalCount: number;
  mode: "normal" | "weakness";
}

interface Question {
  id: number;
  theme: "二重神経支配" | "腕神経叢の構成" | "神経と筋" | "筋と作用";
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

// ==========================================
// 2. 理学療法士国家試験 頻出問題データ群
// ==========================================
const QUESTION_BANK: Question[] = [
  {
    id: 1,
    theme: "二重神経支配",
    question: "二重神経支配の筋肉はどれか。（第51回AM54過去問ベース）",
    options: ["大腿筋膜張筋", "縫工筋", "恥骨筋", "長内転筋", "薄筋"],
    answerIndex: 2,
    explanation: "正解は3の恥骨筋！ゴロの『筋肉がなくて恥ずかしい』の恥骨筋は下肢の重要筋肉。大腿神経と閉鎖神経の二重支配を受けており、股関節の内転・屈曲に作用します！"
  },
  {
    id: 2,
    theme: "二重神経支配",
    question: "深指屈筋について正しいのはどれか。",
    options: [
      "橈側半分は尺骨神経、尺側半分は正中神経支配である",
      "橈側半分は正中神経、尺側半分は尺骨神経支配である",
      "すべて正中神経の単独支配である",
      "すべて尺骨神経の単独支配である",
      "骨間筋とともに手内の内在筋に分類される"
    ],
    answerIndex: 1,
    explanation: "正解は2！ゴロの『深い（深指屈筋）たんぼに虫が二匹…』。人差し指・中指側（橈側）は正中神経、薬指・小指側（尺側）は尺骨神経です。DIP関節（第一関節）を曲げる唯一の筋肉！"
  },
  {
    id: 3,
    theme: "腕神経叢の構成",
    question: "腕神経叢の後神経束から分岐する神経に支配される筋はどれか。",
    options: ["上腕二頭筋", "烏口腕筋", "大胸筋", "上腕筋", "上腕三頭筋"],
    answerIndex: 4,
    explanation: "正解は5の上腕三頭筋！後神経束からは『橈骨神経』と『腋窩神経』が分岐します。橈骨神経は上腕・前腕の伸筋群（上腕三頭筋など）をパワフルに支配しています！"
  },
  {
    id: 4,
    theme: "神経と筋",
    question: "筋皮神経に支配される筋肉の組み合わせで正しいのはどれか。",
    options: [
      "上腕二頭筋・烏口腕筋・上腕筋",
      "上腕三頭筋・肘筋・腕橈骨筋",
      "円回内筋・橈側手根屈筋・長掌筋",
      "尺側手根屈筋・手内在筋群",
      "三角筋・小円筋"
    ],
    answerIndex: 0,
    explanation: "正解は1！筋皮神経は上腕の屈筋群（力こぶの筋肉）の担当です。なお、上腕筋は筋皮神経メインですが、外側部が橈骨神経にも支配される二重支配筋（腕）でしたね！"
  },
  {
    id: 5,
    theme: "筋と作用",
    question: "虫様筋の主な作用（動き）として正しいのはどれか。",
    options: [
      "MP関節伸展、PIP・DIP関節屈曲",
      "MP関節屈曲、PIP・DIP関節伸展",
      "すべての指関節の純粋な屈曲",
      "指の内転（指を閉じる動き）",
      "指の外転（指を開く動き）"
    ],
    answerIndex: 1,
    explanation: "正解は2！虫様筋は『MP関節を曲げながら、PIP・DIP関節（第一・第二関節）を伸ばす』という、バイバイの手の形を作る超特殊な動きをします。国試の大好物です！"
  },
  {
    id: 6,
    theme: "腕神経叢の構成",
    question: "腕神経叢の『内側神経束』からそのまま形成される主たる末梢神経はどれか。",
    options: ["橈骨神経", "腋窩神経", "筋皮神経", "尺骨神経", "長胸神経"],
    answerIndex: 3,
    explanation: "正解は4の尺骨神経！C8・Th1由来の成分は内側神経束を経て尺骨神経を形成します。ここが肘の裏（肘部管）を通って手に向かいます。"
  },
  {
    id: 7,
    theme: "二重神経支配",
    question: "短母指屈筋の支配神経の組み合わせで正しいのはどれか。",
    options: [
      "浅頭：正中神経 ｜ 深頭：尺骨神経",
      "浅頭：尺骨神経 ｜ 深頭：正中神経",
      "浅頭：橈骨神経 ｜ 深頭：正中神経",
      "浅頭：正中神経 ｜ 深頭：筋皮神経",
      "浅頭：閉鎖神経 ｜ 深頭：大腿神経"
    ],
    answerIndex: 0,
    explanation: "正解は1！『たんぼに（短母指屈筋）』。浅い部分（浅頭）は正中神経、深い部分（深頭）は尺骨神経です。国試ではこの中身を入れ替えるひっかけ問題が多発します！"
  },
  {
    id: 8,
    theme: "筋と作用",
    question: "股関節の内転および屈曲（太ももを前に上げる）に作用し、大腿神経と閉鎖神経の二重支配を受ける筋はどれか。",
    options: ["大内転筋", "長内転筋", "恥骨筋", "薄筋", "大腿筋膜張筋"],
    answerIndex: 2,
    explanation: "正解は3の恥骨筋！『恥ずかしい（恥骨筋）』は股関節の内転だけでなく、屈曲（前に上げる）の強力な作用を持ちます。ダイナ（大内転筋）は内転と伸展（後ろに引く）なので、作用で見分けます！"
  }
];

// ==========================================
// 3. ご提示いただいた D3 HistoryChart
// ==========================================
interface HistoryChartProps {
  history: HistoryRecord[];
  onClearHistory?: () => void;
}

export function HistoryChart({ history, onClearHistory }: HistoryChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 260 });
  const [hoveredData, setHoveredData] = useState<HistoryRecord | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        setDimensions({
          width: Math.max(width, 280),
          height: 240,
        });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!svgRef.current || history.length === 0) return;

    const { width, height } = dimensions;
    const margin = { top: 20, right: 25, bottom: 35, left: 45 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const data = [...history].sort((a, b) => a.timestamp - b.timestamp);

    const xScale = d3.scalePoint()
      .domain(data.map((d, i) => `${i + 1}`))
      .range([0, chartWidth]);

    const yScale = d3.scaleLinear()
      .domain([0, 100])
      .range([chartHeight, 0]);

    const yGrid = d3.axisLeft(yScale)
      .tickSize(-chartWidth)
      .tickFormat(() => "")
      .ticks(5);

    g.append("g")
      .attr("class", "grid")
      .call(yGrid)
      .call((g) => g.select(".domain").remove())
      .call((g) =>
        g.selectAll(".tick line")
          .attr("stroke", "#e5e7eb")
          .attr("stroke-dasharray", "4 4")
      );

    const xAxis = d3.axisBottom(xScale)
      .tickFormat((d) => `第 ${d} 回`);

    const yAxis = d3.axisLeft(yScale)
      .ticks(5)
      .tickFormat((d) => `${d}%`);

    g.append("g")
      .attr("transform", `translate(0,${chartHeight})`)
      .call(xAxis)
      .call((g) => g.select(".domain").attr("stroke", "#9ca3af"))
      .call((g) => g.selectAll(".tick text").attr("fill", "#4b5563").attr("class", "text-xs font-semibold"));

    g.append("g")
      .call(yAxis)
      .call((g) => g.select(".domain").attr("stroke", "#9ca3af"))
      .call((g) => g.selectAll(".tick text").attr("fill", "#4b5563").attr("class", "text-xs font-semibold"));

    const colorId = `gradient-${Math.random()}`;
    const gradient = svg.append("defs")
      .append("linearGradient")
      .attr("id", colorId)
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");

    gradient.append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#f97316")
      .attr("stop-opacity", 0.4);

    gradient.append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#fdba74")
      .attr("stop-opacity", 0.0);

    const area = d3.area<HistoryRecord>()
      .x((d, i) => xScale(`${i + 1}`) || 0)
      .y0(chartHeight)
      .y1((d) => yScale(d.accuracy))
      .curve(d3.curveMonotoneX);

    const line = d3.line<HistoryRecord>()
      .x((d, i) => xScale(`${i + 1}`) || 0)
      .y((d) => yScale(d.accuracy))
      .curve(d3.curveMonotoneX);

    g.append("path")
      .datum(data)
      .attr("fill", `url(#${colorId})`)
      .attr("d", area);

    g.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "#f97316")
      .attr("stroke-width", 3.5)
      .attr("d", line);

    const dotsG = g.append("g").attr("class", "dots");
    
    dotsG.selectAll("circle")
      .data(data)
      .enter()
      .append("circle")
      .attr("cx", (d, i) => xScale(`${i + 1}`) || 0)
      .attr("cy", (d) => yScale(d.accuracy))
      .attr("r", 6)
      .attr("fill", "#ffffff")
      .attr("stroke", "#ea580c")
      .attr("stroke-width", 2.5)
      .attr("cursor", "pointer")
      .on("mouseenter", function (event, d) {
        d3.select(this)
          .transition()
          .duration(150)
          .attr("r", 9)
          .attr("fill", "#f97316");
        setHoveredData(d);
      })
      .on("mouseleave", function () {
        d3.select(this)
          .transition()
          .duration(150)
          .attr("r", 6)
          .attr("fill", "#ffffff");
        setHoveredData(null);
      });

  }, [history, dimensions]);

  const totalRuns = history.length;
  const averageAccuracy = totalRuns > 0 
    ? Math.round(history.reduce((acc, curr) => acc + curr.accuracy, 0) / totalRuns)
    : 0;
  const highestAccuracy = totalRuns > 0 
    ? Math.max(...history.map(h => h.accuracy))
    : 0;

  const getEncouragement = (avg: number) => {
    if (avg >= 80) return "素晴らしい完成度！合格圏内に一歩進んでいるよ！このまま首位をキープ！";
    if (avg >= 60) return "いい感じだね！この調子で弱点を徹底的に潰せば、合格間違いなし！";
    if (avg >= 40) return "伸びしろが無限大！一つひとつのコツを身体に叩き込んでいこう！";
    return "最初はここからスタート！焦らずゴロ合わせとイメージで頭を整理しよう！";
  };

  const getFormattedDate = (timestamp: number) => {
    const d = new Date(timestamp);
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  return (
    <div id="d3-history-chart" className="bg-white rounded-2xl shadow-sm border border-orange-100 p-5 md:p-6 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-orange-100 text-orange-600 rounded-lg">
              <TrendingUp className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-bold text-gray-800">学習スコアの成長曲線</h3>
          </div>
          <p className="text-gray-500 text-xs mt-1">演習を重ねるごとに合格力が視覚化されるぞ！</p>
        </div>

        {onClearHistory && history.length > 0 && (
          <button
            onClick={() => {
              if (confirm("これまでの学習履歴をリセットしますか？（新しく綺麗なグラフで再スタートできます）")) {
                onClearHistory();
              }
            }}
            className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 font-medium transition-colors"
          >
            <RefreshCw className="h-3 w-3" /> 履歴をリセット
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-orange-50/50 rounded-xl p-8 text-center border border-dashed border-orange-200">
          <Award className="h-10 w-10 text-orange-300 mx-auto mb-2" />
          <h4 className="font-bold text-gray-700 text-sm">まだ演習の履歴がないようです</h4>
          <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 leading-relaxed">
            クイズ演習を完了すると、本日の解答結果がここに蓄積され、あなたの必勝成長グラフが描画されます！さあ、最初の1歩を踏み出そう！
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-8 flex flex-col justify-center">
            <div ref={containerRef} className="w-full relative h-[250px] flex items-center justify-center">
              <svg ref={svgRef} width={dimensions.width} height={dimensions.height} className="overflow-visible" />
              {hoveredData && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-3 py-1.5 rounded-lg text-[11px] shadow-lg flex flex-col gap-0.5 border border-slate-700 pointer-events-none">
                  <p className="font-semibold text-orange-300 flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {getFormattedDate(hoveredData.timestamp)}
                  </p>
                  <p className="text-gray-200">
                    得点率: <span className="font-bold text-white text-xs">{hoveredData.accuracy}%</span> ({hoveredData.correctedCount}/{hoveredData.totalCount}問)
                  </p>
                  <p className="text-gray-400">
                    モード: {hoveredData.mode === "normal" ? "通常演習" : "弱点克服"}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 bg-orange-50/70 border border-orange-100 rounded-xl p-4 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-orange-800 mb-3">
                <Activity className="h-4 w-4" />
                <span>熱血講師の分析レポート</span>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-white p-2.5 rounded-lg border border-orange-100">
                  <p className="text-[10px] text-gray-500 font-semibold">演習回数</p>
                  <p className="text-lg font-extrabold text-slate-800">{totalRuns}<span className="text-xs font-normal text-gray-500 ml-0.5">回</span></p>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-orange-100">
                  <p className="text-[10px] text-gray-500 font-semibold">最高正解率</p>
                  <p className="text-lg font-extrabold text-orange-600">{highestAccuracy}<span className="text-xs font-normal text-gray-500 ml-0.5">%</span></p>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-orange-100 col-span-2">
                  <p className="text-[10px] text-gray-500 font-semibold">平均正解率</p>
                  <div className="flex items-baseline gap-1.5">
                    <p className="text-xl font-black text-orange-600">{averageAccuracy}%</p>
                    <span className="text-[10px] text-orange-600 font-bold bg-orange-100 px-1 py-0.2 rounded">合格目標 65%+</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white/80 p-3 rounded-lg border border-orange-100/50 mt-1">
              <p className="text-[11px] leading-relaxed text-slate-700 italic font-medium">
                「{getEncouragement(averageAccuracy)}」
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 4. メインアプリケーション (Main App Component)
// ==========================================
export default function App() {
  // アプリの状態
  const [step, setStep] = useState<"menu" | "quiz" | "result">("menu");
  const [mode, setMode] = useState<"normal" | "weakness">("normal");
  const [targetCount, setTargetCount] = useState<number>(5);
  
  // クイズ実行中の状態
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [correctCount, setCorrectCount] = useState<number>(0);

  // 蓄積される学習データ
  const [history, setHistory] = useState<HistoryRecord[]>(() => {
    const saved = localStorage.getItem("pt_quiz_history");
    return saved ? JSON.parse(saved) : [];
  });
  const [weaknessIds, setWeaknessIds] = useState<number[]>(() => {
    const saved = localStorage.getItem("pt_quiz_weaknesses");
    return saved ? JSON.parse(saved) : [];
  });

  // 永続化同期
  useEffect(() => {
    localStorage.setItem("pt_quiz_history", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem("pt_quiz_weaknesses", JSON.stringify(weaknessIds));
  }, [weaknessIds]);

  // クイズ開始処理
  const startQuiz = (selectedMode: "normal" | "weakness", count: number) => {
    let pool: Question[] = [];
    
    if (selectedMode === "weakness") {
      // 弱点克服モード：間違えたIDの配列から問題を抽出
      pool = QUESTION_BANK.filter(q => weaknessIds.includes(q.id));
      if (pool.length === 0) {
        alert("間違えた問題データがまだありません！通常モードで演習を行ってください。");
        return;
      }
    } else {
      // 通常モード：全プール
      pool = [...QUESTION_BANK];
    }

    // シャッフル
    const shuffled = pool.sort(() => Math.random() - 0.5);
    // ユーザー指定の問題数、もしくはプールの上限に切り出す
    const selectedQuestions = shuffled.slice(0, Math.min(count, shuffled.length));

    setMode(selectedMode);
    setTargetCount(selectedQuestions.length);
    setCurrentQuestions(selectedQuestions);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setCorrectCount(0);
    setStep("quiz");
  };

  // 解答確認ボタン
  const handleCheckAnswer = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    const currentQ = currentQuestions[currentIndex];
    if (index === currentQ.answerIndex) {
      setCorrectCount(prev => prev + 1);
      // 正解したら弱点リストから除外
      setWeaknessIds(prev => prev.filter(id => id !== currentQ.id));
    } else {
      // 間違えたら弱点リストに追加（重複なし）
      setWeaknessIds(prev => prev.includes(currentQ.id) ? prev : [...prev, currentQ.id]);
    }
  };

  // 次へ進む
  const handleNext = () => {
    if (currentIndex + 1 < currentQuestions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      // 全問終了 -> 履歴への保存
      const finalCorrect = correctCount + (selectedOption === currentQuestions[currentIndex].answerIndex && isAnswered ? 0 : 0); 
      const accuracy = Math.round((correctCount / currentQuestions.length) * 100);
      
      const newRecord: HistoryRecord = {
        timestamp: Date.now(),
        accuracy,
        correctedCount: correctCount,
        totalCount: currentQuestions.length,
        mode: mode
      };

      setHistory(prev => [...prev, newRecord]);
      setStep("result");
    }
  };

  const clearHistory = () => {
    setHistory([]);
    setWeaknessIds([]);
    localStorage.removeItem("pt_quiz_history");
    localStorage.removeItem("pt_quiz_weaknesses");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800 font-sans antialiased">
      {/* ヘッダー */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-orange-500 text-white rounded-xl shadow-sm">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-base font-black tracking-tight text-slate-800">PT国試絶対合格スマート演習</h1>
              <p className="text-[10px] font-medium text-orange-600">二重支配・腕神経叢・作用の完全網羅</p>
            </div>
          </div>
          {step !== "menu" && (
            <button 
              onClick={() => { if(confirm("メニューに戻りますか？現在のデータは破棄されます")) setStep("menu"); }}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-lg font-bold transition-colors"
            >
              メニューに戻る
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 md:py-8">
        
        {/* ==========================================
            A. メニュー画面 (Menu View)
           ========================================== */}
        {step === "menu" && (
          <div className="space-y-6">
            {/* ゴロ合わせカンペ看板 */}
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 translate-x-4 -translate-y-4 text-orange-300 opacity-20 pointer-events-none">
                <HelpCircle className="h-40 w-40" />
              </div>
              <span className="text-[10px] uppercase font-extrabold tracking-widest bg-white/20 px-2 py-0.5 rounded-full inline-block mb-2">
                必修の魔法フレーズ
              </span>
              <h2 className="text-lg md:text-xl font-black mb-1.5 leading-snug">
                「深いたんぼに 虫が二匹。ダイナとダイニ。筋肉がなくて恥ずかしい胸と腕。」
              </h2>
              <p className="text-orange-100 text-xs leading-relaxed">
                この一言に上肢・下肢の重要二重神経支配、さらには神経のヒントがすべて集約されています。
              </p>
            </div>

            {/* カスタマイズコントロール */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* モード選択 */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                  <LayoutDashboard className="h-4 w-4 text-orange-500" />
                  1. 演習モードを選んでください
                </label>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    onClick={() => setMode("normal")}
                    className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${mode === "normal" ? "border-orange-500 bg-orange-50/40 ring-2 ring-orange-400/20" : "border-slate-200 hover:border-slate-300 bg-white"}`}
                  >
                    <CheckCircle className={`h-5 w-5 mt-0.5 shrink-0 ${mode === "normal" ? "text-orange-500" : "text-slate-300"}`} />
                    <div>
                      <p className="text-sm font-bold text-slate-800">通常演習モード</p>
                      <p className="text-xs text-gray-500 mt-0.5">全問題プールからランダムに出題し、総合的な実力を底上げします。</p>
                    </div>
                  </button>

                  <button
                    onClick={() => weaknessIds.length > 0 && setMode("weakness")}
                    disabled={weaknessIds.length === 0}
                    className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${weaknessIds.length === 0 ? "opacity-40 cursor-not-allowed bg-slate-50" : mode === "weakness" ? "border-red-500 bg-red-50/40 ring-2 ring-red-400/20" : "border-slate-200 hover:border-slate-300 bg-white"}`}
                  >
                    <XCircle className={`h-5 w-5 mt-0.5 shrink-0 ${mode === "weakness" ? "text-red-500" : "text-slate-300"}`} />
                    <div>
                      <p className="text-sm font-bold text-slate-800">弱点克服モード ({weaknessIds.length}問蓄積)</p>
                      <p className="text-xs text-gray-500 mt-0.5">過去に間違えた問題、苦手なテーマだけをピンポイントで再チャレンジします。</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* 問題数選択 & トリガー */}
              <div className="flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                    <Activity className="h-4 w-4 text-orange-500" />
                    2. 本日の挑戦問題数
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[3, 5, 10].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setTargetCount(num)}
                        className={`py-2.5 px-4 text-sm font-bold rounded-xl border transition-all ${targetCount === num ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"}`}
                      >
                        {num} 問
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => startQuiz(mode, targetCount)}
                  className={`w-full py-4 rounded-xl font-black text-white text-base shadow-sm transition-all flex items-center justify-center gap-1 bg-orange-500 hover:bg-orange-600 hover:shadow-md`}
                >
                  国試演習スタート！ <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* あなたが用意した高品質な成長グラフをレンダリング */}
            <HistoryChart history={history} onClearHistory={clearHistory} />
          </div>
        )}

        {/* ==========================================
            B. クイズ真っ最中画面 (Quiz Testing View)
           ========================================== */}
        {step === "quiz" && currentQuestions.length > 0 && (
          <div className="space-y-4 max-w-2xl mx-auto">
            {/* 進捗プログレス */}
            <div className="flex justify-between items-center bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-xs font-bold text-slate-500">
                進行度: <span className="text-orange-600 font-extrabold text-sm">{currentIndex + 1}</span> / {currentQuestions.length} 問
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-700">
                {currentQuestions[currentIndex].theme}
              </span>
            </div>

            {/* 問題カード */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-xs space-y-5">
              <h3 className="text-base font-bold text-slate-800 leading-relaxed">
                {currentQuestions[currentIndex].question}
              </h3>

              {/* 選択肢ボタン */}
              <div className="space-y-2">
                {currentQuestions[currentIndex].options.map((option, idx) => {
                  const isCurrentSelection = selectedOption === idx;
                  const isCorrectAnswer = idx === currentQuestions[currentIndex].answerIndex;
                  
                  let btnStyle = "border-slate-200 bg-white hover:bg-slate-50/50 text-slate-700";
                  if (isAnswered) {
                    if (isCorrectAnswer) {
                      btnStyle = "border-green-500 bg-green-50 text-green-800 font-semibold";
                    } else if (isCurrentSelection) {
                      btnStyle = "border-red-500 bg-red-50 text-red-800 font-semibold";
                    } else {
                      btnStyle = "border-slate-100 bg-slate-50/30 text-slate-400 cursor-not-allowed";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleCheckAnswer(idx)}
                      disabled={isAnswered}
                      className={`w-full p-3.5 text-left text-sm rounded-xl border transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isAnswered && isCorrectAnswer ? "bg-green-500 text-white" : isAnswered && isCurrentSelection ? "bg-red-500 text-white" : "bg-slate-100 text-slate-500"}`}>
                          {idx + 1}
                        </span>
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 熱血講師のリアルタイム徹底解説フィードバック */}
              {isAnswered && (
                <div className={`rounded-xl p-4 border animate-fadeIn space-y-2 ${selectedOption === currentQuestions[currentIndex].answerIndex ? "bg-green-50/50 border-green-100" : "bg-red-50/50 border-red-100"}`}>
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    {selectedOption === currentQuestions[currentIndex].answerIndex ? (
                      <span className="text-green-600 flex items-center gap-1">🎉 素晴らしい！大正解！</span>
                    ) : (
                      <span className="text-red-600 flex items-center gap-1">😭 おっと！次はリベンジだ！</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {currentQuestions[currentIndex].explanation}
                  </p>
                  
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={handleNext}
                      className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-0.5 transition-colors shadow-xs"
                    >
                      {currentIndex + 1 === currentQuestions.length ? "結果を見る" : "次の問題へ"} <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==========================================
            C. 演習結果まとめ画面 (Result Dashboard)
           ========================================== */}
        {step === "result" && (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-6 shadow-sm text-center space-y-6 animate-fadeIn">
            <div>
              <div className="w-14 h-14 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <Award className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-black text-slate-800">お疲れ様でした！演習完了！</h2>
              <p className="text-slate-400 text-xs mt-0.5">今回のスコアが成長曲線グラフに新しく記録されたぞ！</p>
            </div>

            {/* スコアサマリー */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 grid grid-cols-2 gap-2">
              <div className="text-center bg-white p-3 rounded-lg shadow-2xs">
                <p className="text-[10px] text-gray-400 font-bold">正解数</p>
                <p className="text-2xl font-black text-slate-800">
                  {correctCount} <span className="text-xs font-normal text-slate-400">/ {currentQuestions.length}問</span>
                </p>
              </div>
              <div className="text-center bg-white p-3 rounded-lg shadow-2xs">
                <p className="text-[10px] text-gray-400 font-bold">今回の得点率</p>
                <p className="text-2xl font-black text-orange-600">
                  {Math.round((correctCount / currentQuestions.length) * 100)}%
                </p>
              </div>
            </div>

            {/* 弱点誘導 */}
            {weaknessIds.length > 0 ? (
              <div className="bg-red-50 border border-red-100/50 rounded-xl p-3.5 text-left text-xs">
                <p className="font-bold text-red-800 flex items-center gap-1 mb-1">
                  💡 間違えた問題をその場で今すぐ復習する？
                </p>
                <p className="text-red-600 leading-relaxed font-medium">
                  現在、苦手リストに計 <span className="font-bold underline">{weaknessIds.length}問</span> の問題が蓄積されています。記憶が新しいうちにやり直すのが合格への1番の近道です！
                </p>
                <button
                  onClick={() => startQuiz("weakness", 5)}
                  className="mt-3 w-full bg-white hover:bg-red-100/40 text-red-600 border border-red-200 font-bold py-2 rounded-lg transition-colors text-center shadow-2xs"
                >
                  間違えた問題（弱点克服）に挑戦する
                </button>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-100/50 rounded-xl p-3.5 text-left text-xs text-green-700">
                <p className="font-bold text-green-800 flex items-center gap-1 mb-1">
                  ✨ パーフェクト！弱点はありません！
                </p>
                現在、間違えた問題（弱点リスト）は0問です。素晴らしいクオリティです。この調子で他の問題もなぎ倒していきましょう！
              </div>
            )}

            <button
              onClick={() => setStep("menu")}
              className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3.5 rounded-xl transition-all shadow-xs text-sm"
            >
              トップメニュー（履歴グラフ）に戻る
            </button>
          </div>
        )}

      </main>
    </div>
  );
}