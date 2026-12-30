// 簡報內容檔：只需要改這個檔案的引號裡的字，存檔後按 F5。
// 作品頁：wide: true 是 16:9 橫框，沒寫就是 9:16 直框；skip: true 會藏起那一頁。
window.DECK = {
  cover: {
    title: '聖夜',
    subtitle: '四張會動的賀卡',
    course: '全球公民素養・藝術創新組',
    members: ['關杞建', '陳繹帆', '林育萱', '陳亮均']
  },
  labels: {
    concept: '創作理念'
  },
  works: [
    {
      star: 'down', // 星星停的位置：down、left、right，作品會跟著它的方向進場
      title: '團圞',
      author: '關杞建',
      concept: '一年多沒回馬來西亞了。聖誕夜一家人團圓的感覺很好，所以把想念畫出來，好像自己也回到家裡，跟家人和貓一起過了這個聖誕。人回不去，心先回去了。',
      video: 'media/card-02-family.mp4',
      poster: 'media/card-02-family-poster.jpg',
      still: 'media/still-02-family.jpg'
    },
    {
      wide: true,
      star: 'left',
      title: '聖誕也瘋狂',
      author: '陳繹帆',
      concept: '想走搞笑路線，參考了一些卡通裡的畫面。希望大家覺得不會太無聊，有想看下去的心就好。',
      video: 'media/card-04-yifan.mp4',
      poster: 'media/card-04-yifan-poster.jpg',
      still: 'media/still-04-yifan.jpg'
    },
    {
      star: 'right',
      line: 'curve', // 光邊的形狀：down 直、across 橫、curve 彎、round 圓角、wave 波浪
      title: '冬夜小鎮的 聖誕祝福',
      author: '林育萱',
      concept: '用深藍色夜空搭配暖黃色燈光，營造溫馨的聖誕氛圍，再加入聖誕老人揮手和鏡頭推進。希望大家看完能感受到溫暖、療癒，也收到一點節日的祝福。',
      video: 'media/card-03-yuxuan.mp4',
      poster: 'media/card-03-yuxuan-poster.jpg',
      still: 'media/still-03-yuxuan.jpg'
    },
    {
      star: 'down',
      starAt: 0.45,
      line: 'round',
      title: '聖誕戰車',
      author: '陳亮均',
      concept: '把「守護」變成最溫暖的節日驚喜。聖誕老人開著掛滿燈飾與花圈的雲豹甲車，載著禮物與麋鹿出發，用反差萌把硬派印象轉化為「雲豹快遞」。',
      video: 'media/card-05-liangjun.mp4',
      poster: 'media/card-05-liangjun-poster.jpg',
      still: 'media/still-05-liangjun.jpg'
    }
  ],
  // 後四頁照 PPT 第 6 到 9 頁擺：box 是左、上、寬、高
  texts: [
    { title: "創作理念", line: "idea", slide: true, items: [
      {"box": [130, 84, 1000, 120], "pad": [0, 0, 0, 0], "mid": true, "lines": [{"t": "創作理念", "size": 92, "spacing": 8, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [134, 226, 1240, 70], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "四種聖誕，都想把祝福送到看的人手上", "size": 46, "color": "#F4EDDF", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [150, 706, 500, 72], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "主題", "size": 54, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "center"}]},
      {"box": [150, 788, 500, 230], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "團圓、歡笑、祝福、守護，", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "center"}, {"t": "四個人各選了自己的聖誕", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "center"}]},
      {"box": [710, 706, 500, 72], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "畫面元素", "size": 54, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "center"}]},
      {"box": [710, 788, 500, 230], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "聖誕老人、禮物、聖誕樹，", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "center"}, {"t": "還有雪夜小鎮和雲豹甲車", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "center"}]},
      {"box": [1270, 706, 500, 72], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "氣氛", "size": 54, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "center"}]},
      {"box": [1270, 788, 500, 230], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "暖黃的燈光配上冬天的夜，", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "center"}, {"t": "有溫馨，也有幽默", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "center"}]}
    ] },
    { title: "創作過程", line: "steps", slide: true, items: [
      {"box": [130, 84, 1000, 120], "pad": [0, 0, 0, 0], "mid": true, "lines": [{"t": "創作過程", "size": 92, "spacing": 8, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [130, 420, 510, 72], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "構思", "size": 54, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [130, 494, 510, 130], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "先想好主題和氣氛，", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}, {"t": "再決定畫面裡放什麼", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}]},
      {"box": [138, 278, 104, 104], "pad": [0, 0, 0, 0], "mid": true, "lines": [{"t": "1", "size": 52, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "center"}]},
      {"box": [147, 653, 446, 266], "image": "media/step-1.jpg"},
      {"box": [700, 420, 510, 72], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "生成卡片", "size": 54, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [700, 494, 510, 130], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "用 AI 生成靜態卡片，", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}, {"t": "看效果再改", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}]},
      {"box": [708, 278, 104, 104], "pad": [0, 0, 0, 0], "mid": true, "lines": [{"t": "2", "size": 52, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "center"}]},
      {"box": [717, 653, 446, 266], "image": "media/step-2.jpg"},
      {"box": [1270, 420, 510, 72], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "讓卡片動起來", "size": 54, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [1270, 494, 510, 130], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "加上揮手、鏡頭推進，", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}, {"t": "反覆調整到接近想像", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}]},
      {"box": [1278, 278, 104, 104], "pad": [0, 0, 0, 0], "mid": true, "lines": [{"t": "3", "size": 52, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "center"}]},
      {"box": [1287, 653, 446, 266], "image": "media/step-3.jpg"}
    ] },
    { title: "反思", line: "reflect", slide: true, items: [
      {"box": [120, 84, 1000, 120], "pad": [0, 0, 0, 0], "mid": true, "lines": [{"t": "反思", "size": 92, "spacing": 8, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [160, 436, 440, 72], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "成果會有落差", "size": 54, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [160, 528, 440, 390], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "生成的效果不一定跟想的一樣，要慢慢調整細節，把落差縮小。", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}, {"t": "", "size": 36, "color": null, "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}, {"t": "陳繹帆", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}]},
      {"box": [740, 404, 440, 72], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "動作不太自然", "size": 54, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [740, 496, 440, 390], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "人物動作有時會怪怪的，要多試幾次、多改幾次。", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}, {"t": "", "size": 36, "color": null, "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}, {"t": "林育萱", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}]},
      {"box": [1320, 436, 440, 72], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "還是要自己判斷", "size": 54, "color": "#E9CB94", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [1320, 528, 440, 390], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "AI 能提高效率，但思考、表達清楚和決定怎麼改，都要靠自己。", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}, {"t": "", "size": 36, "color": null, "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}, {"t": "陳繹帆、林育萱", "size": 36, "color": "#F4EDDF", "font": "Microsoft JhengHei", "bold": false, "lh": 1.2, "align": "left"}]}
    ] },
    { title: "謝謝觀看", line: "end", slide: true, items: [
      {"box": [204, 520, 1000, 110], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "把祝福送到你手上，聖誕快樂", "size": 56, "color": "#F4EDDF", "font": "Microsoft JhengHei Light", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [204, 764, 900, 56], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "全球公民素養　藝術創新組", "size": 38, "spacing": 2, "color": "#E9CB94", "font": "Microsoft JhengHei", "bold": false, "lh": 1, "align": "left"}]},
      {"box": [204, 830, 1000, 56], "pad": [0, 0, 0, 0], "mid": false, "lines": [{"t": "關杞建　陳繹帆　林育萱　陳亮均", "size": 40, "color": "#D9D0BF", "font": "Microsoft JhengHei", "bold": false, "lh": 1, "align": "left"}]}
    ] }
  ]
};
