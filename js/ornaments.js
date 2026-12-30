// 裝飾使用 960 × 540 參考圖座標，與簡報舞台等比例縮放。
window.slideOrnaments = function (line) {
  'use strict';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'slide-ornaments');
  svg.setAttribute('viewBox', '0 0 960 540');
  svg.setAttribute('width', 1920);
  svg.setAttribute('height', 1080);
  svg.setAttribute('aria-hidden', 'true');

  const id = 'foil-' + line;
  const gold = 'url(#' + id + ')';
  const reverse = 'url(#' + id + '-reverse)';
  const colors = ['#814814','#ffe6ac','#b87a30','#ffedc6','#cf9139','#8b511b','#ffdfa1','#fff1cb','#a4631d','#e3b15d'];
  const gradient = (name, x) => `<linearGradient id="${name}" x2="${x}" y2="75%">
    ${colors.map((c,i) => `<stop offset="${i/9}" stop-color="${c}"/>`).join('')}
  </linearGradient>`;
  let art = `<defs>${gradient(id,'67%')}${gradient(id+'-reverse','24%')}
    <radialGradient id="${id}-cut">
      <stop offset="56%" stop-color="white" stop-opacity="0"/>
      <stop offset="100%" stop-color="white"/>
    </radialGradient></defs>`;

  // 在金框與松枝交會處讓出下層場景的星芒。
  function showSceneStar(x,y,r) {
    art = `<defs><mask id="${id}-opening" maskUnits="userSpaceOnUse" x="0" y="0" width="960" height="540">
      <path fill="white" fill-rule="evenodd" d="M0 0H960V540H0Z M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 -${r*2} 0"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}-cut)"/>
    </mask></defs><g mask="url(#${id}-opening)">${art}</g>`;
  }

  // 依序疊出陰影、暗邊、凸面和高光。
  function relief(shape, width) {
    for (const [scale, color, y] of [[1.4,'#070402',2],[1,'#5d3615',0],[.86,gold,0],
      [.57,'#794816',.3],[.42,reverse,0],[.11,'#ffe6b3',-.35]]) {
      art += `<${shape} fill="none" stroke="${color}" stroke-width="${width*scale}" transform="translate(0 ${y})"/>`;
    }
  }

  function ring(x,y,r,width,base) {
    art += `<circle cx="${x}" cy="${y}" r="${r}" fill="${base}"/>`;
    relief(`circle cx="${x}" cy="${y}" r="${r}"`, width);
  }

  function frame(x,y,w,h) {
    relief(`rect x="${x}" y="${y}" width="${w}" height="${h}"`, 6);
    for (const dx of [0,w]) for (const dy of [0,h]) {
      const a = dx ? -3 : 3, b = dy ? -3 : 3;
      art += `<path d="M${x+dx-a} ${y+dy-b}l${2*a} ${2*b}" stroke="#744516" stroke-width=".6"/>`;
    }
  }

  function star() {
    art += '<g transform="translate(200 260)">';
    for (let i=0; i<8; i++) {
      const len = i%2 ? 20 : i%4 ? 37 : 60;
      const light = ['#ffe5b1','#cea264','#eac583','#ffdda1','#f7d390','#916332','#fff3d6','#ffe7b4'][i];
      art += `<g transform="rotate(${i*45})">
        <path d="M0 0L-4.8 -10 0 -${len}Z" fill="${light}"/>
        <path d="M0 0L4.8 -10 0 -${len}Z" fill="${i<4?'#91662d':'#c09960'}"/></g>`;
    }
    art += '</g>';
  }

  function snowflake() {
    let rays = '';
    for (let i=0; i<6; i++) {
      rays += `<path transform="rotate(${60*i})" d="M0 0V-51M-8 -46L0 -40 8 -46M-12 -37L0 -29 12 -37M-10 -24L0 -17 10 -24"/>`;
    }
    art += `<g transform="translate(760 260)" fill="none" stroke-linecap="round">
      <g stroke="#633910" stroke-width="2.2">${rays}</g>
      <g stroke="${gold}" stroke-width="1.55">${rays}</g></g>`;
  }

  // 每根枝條沿二次曲線生長，針葉方向取自當地切線。
  let seed = 1287;
  function random() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const point = (x,y) => x.toFixed(1)+' '+y.toFixed(1);
  function sprig(x,y,cx,cy,ex,ey,size=1) {
    const length = Math.hypot(ex-x,ey-y);
    const shades = ['#764617','#a06624','#dc9940','#c07d34','#fbc87b','#ffe6ae'];
    const leaves = shades.map(()=>'');
    for (let i=0; i<length*1.72/size; i++) {
      const t = random(), u = 1-t;
      const px = u*u*x+2*u*t*cx+t*t*ex, py = u*u*y+2*u*t*cy+t*t*ey;
      const angle = Math.atan2(u*(cy-y)+t*(ey-cy),u*(cx-x)+t*(ex-cx));
      const side = i%2 ? 1 : -1;
      const a = angle+side*(.22+random()*.79)*(1-.46*t*t*t);
      const len = size*(12+random()*22)*(1-.37*t*t);
      const dx = Math.cos(a), dy = Math.sin(a);
      const width = size*(.26+random()*.41);
      const k = Math.floor(random()*shades.length);
      leaves[k] += 'M'+point(px-dy*width,py+dx*width)+'L'+point(px+dx*len,py+dy*len)+'L'+point(px+dy*width,py-dx*width)+'Z';
    }
    art += `<path d="M${x} ${y}Q${cx} ${cy} ${ex} ${ey}" fill="none" stroke="${gold}" stroke-width="${2*size}"/>`;
    for (const i of [0,2,4,1,5,3]) art += `<path fill="${shades[i]}" d="${leaves[i]}"/>`;
  }

  function wreath() {
    art += '<g transform="translate(480 260)">';
    for (let i=0; i<12; i++) {
      art += `<g transform="rotate(${i*30})">`;
      sprig(-15,-35, 0,-42, 15,-37,.76);
      sprig(-8,-37, 1,-45, 10,-46,.36);
      art += '</g>';
    }
    art += '</g>';
  }

  function corner() {
    const offset = {idea:0,steps:28,reflect:54}[line];
    const tip = 785-offset, top = 6+offset*.26;
    const at = t => [970*(1-t)**2+2*853*t*(1-t)+tip*t*t,
      top*(1-t)**2+120*t*(1-t)+139*t*t];
    sprig(970,top, 853,60, tip,139);
    sprig(...at(.31), 853,33, 818,40-offset*.16);
    sprig(...at(.15), 910,93, 894-offset*.5,111);
    sprig(...at(.5), 850-offset*.55,119, 836-offset*.6,144);
  }

  if (line === 'idea') {
    [200,480,760].forEach((x,i)=>{
      ring(x,260,71,5.8,['#1e1914','#080604','#100d0a'][i]);
      relief(`circle cx="${x}" cy="260" r="61.5"`,2);
    });
    star();
    wreath();
    snowflake();
    corner();
  } else if (line === 'steps') {
    [95,380,665].forEach((x,i)=>{
      ring(x,165,26,3.5,['#241f19','#100d09','#0c0906'][i]);
      frame(x-26,322,232,142);
    });
    corner();
  } else if (line === 'reflect') {
    frame(64,184,253,287);
    frame(354,164,252,287);
    frame(644,184,252,287);
    showSceneStar(480,162,17);
    corner();
  } else if (line === 'end') {
    for (const x of [677.5,690.5]) {
      art += `<rect x="${x}" width="2.3" height="540" fill="${gold}"/>`;
    }
    const at = t => [845-220*t+23*t*t,467-150*t-40*t*t];
    sprig(845,467, 735,392, 648,277);
    sprig(...at(.09), 768,458, 708,449);
    sprig(...at(.26), 778,365, 743,321);
    sprig(...at(.49), 674,381, 616,388);
    sprig(...at(.69), 646,345, 590,312);
    art += `<path d="M845 467L872 488" stroke="${gold}" stroke-width="2.4"/>`;
    showSceneStar(684,345,24);
  }
  svg.innerHTML = art;
  return svg;
};
