// 시계
setInterval(() => {
    document.getElementById('clock').innerText = new Date().toLocaleTimeString('ko-KR');
}, 1000);

// ★페이지 전환의 핵심: 오직 active만 제어★
function nav(pageId) {
    document.querySelectorAll('.page-layer').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    window.scrollTo(0,0);
}

// 회원가입
function checkPw() {
    const p1 = document.getElementById('s_pw').value;
    const p2 = document.getElementById('s_pw_c').value;
    document.getElementById('s_btn').disabled = !(p1 && p1 === p2);
}

function doSignup() {
    localStorage.setItem('NCF_ID', document.getElementById('s_id').value);
    localStorage.setItem('NCF_NICK', document.getElementById('s_nick').value);
    alert("가입 완료! 로그인을 진행하세요.");
    nav('page-login');
}

// 로그인
function doLogin() {
    const lid = document.getElementById('l_id').value;
    const sid = localStorage.getItem('NCF_ID');
    const snick = localStorage.getItem('NCF_NICK');
    document.getElementById('nickArea').innerText = (lid === sid) ? snick : lid;
    nav('page-dashboard');
    setTimeout(() => loadTV('BTCUSDT'), 300);
}

// ★탭 전환의 핵심: 오직 active만 제어★
function tab(name) {
    document.querySelectorAll('.pane').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.m-item').forEach(m => m.classList.remove('active'));
    
    document.getElementById('tab-' + name).classList.add('active');
    event.currentTarget.classList.add('active');

    if(name === 'asset') setTimeout(drawC, 150);
    if(name === 'cal') {
        document.getElementById('cal-iframe').innerHTML = `<iframe src="https://www.tradingview-widget.com/embed-widget/events/?locale=ko#%7B%22colorTheme%22%3A%22dark%22%2C%22isTransparent%22%3Atrue%2C%22importanceFilter%22%3A%220%22%7D" style="width:100%; height:100%; border:none;"></iframe>`;
    }
}

// 트레이딩뷰
function loadTV(sym = "BTCUSDT") {
    const s = document.getElementById('sInp').value.toUpperCase() || sym;
    document.getElementById('tv-box').innerHTML = "";
    new TradingView.widget({ "autosize": true, "symbol": s, "interval": "60", "theme": "dark", "container_id": "tv-box" });
}

// 자산 그래프
let aLog = JSON.parse(localStorage.getItem('NCF_A')) || [];
let tLog = JSON.parse(localStorage.getItem('NCF_T')) || [];
let chart = null;

function calcSum() {
    const usd = parseFloat(document.getElementById('usdI').value || 0);
    const krw = parseFloat(document.getElementById('krwI').value || 0);
    const total = usd + (krw / 1350);
    document.getElementById('totalV').innerText = "$ " + total.toLocaleString(undefined, {minimumFractionDigits: 2});
    return total;
}

function saveAsset() {
    const total = calcSum();
    const gr = parseFloat(document.getElementById('goalR').value || 0);
    if(total <= 0) return alert("자산을 입력하세요.");
    
    aLog.push(total);
    if(tLog.length === 0) tLog.push(total);
    else tLog.push(tLog[tLog.length-1] * (1 + gr/100));
    
    localStorage.setItem('NCF_A', JSON.stringify(aLog));
    localStorage.setItem('NCF_T', JSON.stringify(tLog));
    drawC();
}

function drawC() {
    const ctx = document.getElementById('assetChart').getContext('2d');
    if(chart) chart.destroy();
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: aLog.map((_, i) => (i+1)+"일"),
            datasets: [
                { label: '실제 자산', data: aLog, borderColor: '#f0b90b', fill: true, backgroundColor: 'rgba(240, 185, 11, 0.1)', tension: 0.2 },
                { label: '목표 추세', data: tLog, borderColor: '#848e9c', borderDash: [5, 5], fill: false, tension: 0.2 }
            ]
        },
        options: { 
            responsive: true, maintainAspectRatio: false,
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#888' } },
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#888' } }
            }
        }
    });
}

// 매매 일지
function previewImg(event) {
    const reader = new FileReader();
    reader.onload = function() {
        const output = document.getElementById('pview');
        output.src = reader.result;
        output.classList.remove('d-none');
    }
    if(event.target.files[0]) reader.readAsDataURL(event.target.files[0]);
}

function saveJournal() {
    const sym = document.getElementById('jSym').value;
    const memo = document.getElementById('jMemo').value;
    const img = document.getElementById('pview').src;
    const isLong = document.getElementById('jLong').checked;
    
    if(!sym || !memo) return alert("종목명과 복기 내용을 입력하세요.");
    
    const posTag = isLong ? `<span class="pos-tag tag-long">LONG</span>` : `<span class="pos-tag tag-short">SHORT</span>`;
    const div = document.createElement('div');
    div.className = "journal-post";
    
    let htmlContent = `
        <div class="j-head">
            <div><strong class="gold" style="font-size: 1.2rem; margin-right: 10px;">${sym}</strong> ${posTag}</div>
            <div style="color: #848e9c; font-size: 0.85rem;">${new Date().toLocaleString('ko-KR')}</div>
        </div>
        <p style="line-height: 1.6;">${memo.replace(/\n/g, '<br>')}</p>
    `;
    
    if(document.getElementById('pview').classList.contains('d-none') === false) {
        htmlContent += `<img src="${img}" style="width: 100%; border-radius: 10px; margin-top: 15px; border: 1px solid #2a2e33;">`;
    }
    
    div.innerHTML = htmlContent;
    document.getElementById('jFeed').prepend(div);
    
    // 초기화
    document.getElementById('jSym').value = '';
    document.getElementById('jMemo').value = '';
    document.getElementById('pview').classList.add('d-none');
    document.getElementById('pview').src = '';
    document.getElementById('jFile').value = '';
}

// 수익 계산기
function runPnl() {
    const en = parseFloat(document.getElementById('cEn').value);
    const ex = parseFloat(document.getElementById('cEx').value);
    const lv = parseFloat(document.getElementById('cLv').value) || 1;
    const isLong = document.getElementById('cLong').checked;
    
    if(en && ex) {
        let res = isLong ? ((ex - en) / en) * 100 * lv : ((en - ex) / en) * 100 * lv;
        const target = document.getElementById('pnlRes');
        target.innerText = res.toFixed(2) + "%";
        target.style.color = res >= 0 ? "#0ecb81" : "#f6465d";
    } else {
        document.getElementById('pnlRes').innerText = "0.00%";
        document.getElementById('pnlRes').style.color = "#f0b90b";
    }
}

// 커뮤니티
function addPost() {
    const txt = document.getElementById('cTitle').value;
    if(!txt) return;
    const div = document.createElement('div');
    div.className = "comm-post";
    div.innerHTML = `<b>Trader_${Math.floor(Math.random()*1000)}</b><p style="margin-top: 10px;">${txt}</p>`;
    document.getElementById('cFeed').prepend(div);
    document.getElementById('cTitle').value = "";
}