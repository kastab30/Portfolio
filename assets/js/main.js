// Lightweight terminal-typing effect (left column)
function sleep(ms){return new Promise(r=>setTimeout(r,ms))}

// Model zoom configuration — edit these values in code to enable/disable zoom
// - enabled: true to allow zooming; false to keep zoom disabled
// - defaultZoom: numeric scale used when method === 'css'
// - method: 'css' (applies CSS scale) or 'camera' (requires model-viewer camera API)
const MODEL_ZOOM_CONFIG = {
	enabled: true,
	defaultZoom: 1,
	method: 'css'
};

const terminalLines = [
	{text:'>  $ Status:   online', cls:'prompt'},
	{text:'', cls:'plain'},
	{text:'>  $ whoAmI    Kastab Garai', cls:'prompt'},
	{text:'', cls:'plain'},
	{text:'>  $ pwd       /home/kastab/In/punjab', cls:'prompt'},
	{text:'', cls:'plain'},
    {text:'>  $ uptime    4+ years in CyberSecurity', cls:'prompt'},
	{text:'', cls:'plain'},
	{text:'>  $ current-role   Founder - Bug2Build && Public-speaker && Bug-Hunter', cls:'prompt'},
	{text:'', cls:'plain'},
	{text:'>  $ Mode:   colloboration', cls:'prompt'},
	{text:'', cls:'plain'},
	{text:'└───(rootaccess㉿rootAccess)-[~]$  ./view_logs.sh', cls:'plain'},

];

// keywords to highlight
const KEYWORDS = ['status','whoami','pwd','uptime','current-role','Mode'];

function tokenize(text, keywords){
	const tokens = [];
	let pos = 0;
	while(pos < text.length){
		let nextIdx = -1;
		let nextKw = null;
		for(const kw of keywords){
			const idx = text.toLowerCase().indexOf(kw.toLowerCase(), pos);
			if(idx !== -1 && (nextIdx === -1 || idx < nextIdx)){
				nextIdx = idx;
				nextKw = text.slice(idx, idx + kw.length); // preserve original case
			}
		}
		if(nextIdx === -1){
			tokens.push({type:'text', text: text.slice(pos)});
			break;
		}
		if(nextIdx > pos) tokens.push({type:'text', text: text.slice(pos, nextIdx)});
		tokens.push({type:'kw', text: nextKw});
		pos = nextIdx + nextKw.length;
	}
	return tokens;
}

async function typeWithKeywords(parent, text, cursor){
	const tokens = tokenize(text, KEYWORDS);
	for(const token of tokens){
		if(token.type === 'text'){
			const tn = document.createTextNode('');
			parent.appendChild(tn);
			for(let i=0;i<token.text.length;i++){
				tn.nodeValue += token.text[i];
				cursor.style.opacity = '1';
				const jitter = 18 + Math.floor(Math.random()*32);
				await sleep(jitter);
			}
		} else if(token.type === 'kw'){
			const span = document.createElement('span');
			span.className = 'term-keyword';
			parent.appendChild(span);
			for(let i=0;i<token.text.length;i++){
				span.textContent += token.text[i];
				cursor.style.opacity = '1';
				const jitter = 18 + Math.floor(Math.random()*32);
				await sleep(jitter);
			}
		}
	}
}

async function typeTerminal(container, cursor){
	await sleep(220); // slight delay before start
	for(const item of terminalLines){
		const line = document.createElement('div');
		line.className = 'term-line';
		if(item.cls==='prompt') line.classList.add('prompt');
		container.appendChild(line);
		const text = item.text || '';
		// use keyword-aware typing
		await typeWithKeywords(line, text, cursor);
		// finished line
		line.classList.add('show');
		if(item.cls==='link' && text.includes(':')){
			const parts = text.split(': ');
			const href = parts[1] ? parts[1].trim() : '#';
			const a = document.createElement('a');
			a.href = href.startsWith('http') ? href : `mailto:${href}`;
			a.textContent = text;
			a.target = href.startsWith('http') ? '_blank' : '_self';
			a.rel = 'noopener noreferrer';
			line.textContent = '';
			line.appendChild(a);
		}
		await sleep(420 + Math.floor(Math.random()*220));
	}
	cursor.style.opacity = '0';
}

document.addEventListener('DOMContentLoaded', ()=>{
	const out = document.getElementById('terminal-output');
	const cur = document.getElementById('term-cursor');
	console.log('terminal DOM ready?', {out, cur});
	if(out && cur){
		console.log('starting typeTerminal');
		typeTerminal(out, cur).catch(err=>{console.error('typeTerminal error', err)});
	} else {
		console.warn('terminal elements missing — no typing will occur');
	}
	// Apply model-viewer zoom behavior according to `MODEL_ZOOM_CONFIG`.
	const mv = document.getElementById('hero-model');
	if(mv){
		if(MODEL_ZOOM_CONFIG.enabled){
			// allow pointer/scroll zoom
			mv.removeAttribute('disable-zoom');
			if(MODEL_ZOOM_CONFIG.method === 'css'){
				const s = Number(MODEL_ZOOM_CONFIG.defaultZoom) || 1;
				mv.style.transformOrigin = '50% 50%';
				mv.style.transform = `scale(${s})`;
				// expose setter for programmatic changes
				window.setModelZoom = function(v){ mv.style.transform = `scale(${Number(v)||1}`; };
			} else {
				// camera-based zoom is more involved; leave a safe noop but expose setter
				window.setModelZoom = function(){ console.warn('camera-based zoom not implemented in this build'); };
			}
		} else {
			// explicitly disable zoom interactions
			mv.setAttribute('disable-zoom', '');
		}
	}
});
