import './styles.css';

const app = document.querySelector('#app');

app.innerHTML = `
  <main class="shell">
    <section class="workspace">
      <header class="masthead">
        <p class="eyebrow">Historical photo colorization</p>
        <h1>Color Revive</h1>
        <p class="intro">把黑白历史照片转成自然、可信、保留原始质感的彩色版本。</p>
      </header>

      <nav class="tabs" aria-label="Colorization mode">
        <button class="tab active" type="button" data-tab="single">单张</button>
        <button class="tab" type="button" data-tab="batch">批量</button>
      </nav>

      <section class="panel active" data-panel="single">
        <div class="uploader">
          <input id="photoInput" class="file-input" type="file" accept="image/png,image/jpeg,image/webp" />
          <label class="dropzone" for="photoInput">
            <span class="drop-icon">+</span>
            <span class="drop-title">选择一张黑白照片</span>
            <span class="drop-meta">支持 JPG、PNG、WEBP，最大 50MB</span>
          </label>
        </div>

        <div class="actions">
          <button id="colorizeButton" class="primary" type="button" disabled>开始上色</button>
          <button id="resetButton" class="secondary" type="button" disabled>清空</button>
        </div>

        <p id="status" class="status" role="status"></p>

        <div class="comparison">
          <article class="image-slot">
            <div class="image-frame empty" id="originalFrame">
              <span>原图预览</span>
            </div>
            <h2>原始黑白照片</h2>
          </article>

          <article class="image-slot">
            <div class="image-frame empty" id="resultFrame">
              <span>彩色结果</span>
            </div>
            <h2>AI 上色结果</h2>
            <a id="downloadLink" class="download hidden" download="color-revive.png">下载图片</a>
          </article>
        </div>
      </section>

      <section class="panel" data-panel="batch">
        <div class="pending">
          <p class="pending-kicker">Coming soon</p>
          <h2>批量上色待完成</h2>
          <p>这里会用于一次导入多张历史照片、排队处理并统一下载结果。当前版本先把单张流程做好。</p>
        </div>
      </section>
    </section>
  </main>
`;

const tabs = [...document.querySelectorAll('.tab')];
const panels = [...document.querySelectorAll('.panel')];
const input = document.querySelector('#photoInput');
const colorizeButton = document.querySelector('#colorizeButton');
const resetButton = document.querySelector('#resetButton');
const status = document.querySelector('#status');
const originalFrame = document.querySelector('#originalFrame');
const resultFrame = document.querySelector('#resultFrame');
const downloadLink = document.querySelector('#downloadLink');

let selectedFile = null;

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((item) => item.classList.toggle('active', item === tab));
    panels.forEach((panel) => panel.classList.toggle('active', panel.dataset.panel === tab.dataset.tab));
  });
});

input.addEventListener('change', () => {
  selectedFile = input.files?.[0] || null;
  clearResult();

  if (!selectedFile) {
    resetOriginal();
    return;
  }

  const previewUrl = URL.createObjectURL(selectedFile);
  originalFrame.classList.remove('empty');
  originalFrame.innerHTML = `<img src="${previewUrl}" alt="原始黑白照片预览" />`;
  colorizeButton.disabled = false;
  resetButton.disabled = false;
  setStatus('照片已准备好，可以开始上色。');
});

colorizeButton.addEventListener('click', async () => {
  if (!selectedFile) return;

  const formData = new FormData();
  formData.append('image', selectedFile);

  setBusy(true);
  setStatus('正在调用 ChatGPT 图片模型上色，这可能需要几十秒...');
  clearResult();

  try {
    const response = await fetch('/api/colorize', {
      method: 'POST',
      body: formData
    });
    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || '上色失败，请稍后再试。');
    }

    resultFrame.classList.remove('empty');
    resultFrame.innerHTML = `<img src="${payload.imageUrl}" alt="AI 上色后的彩色照片" />`;
    downloadLink.href = payload.imageUrl;
    downloadLink.classList.remove('hidden');
    setStatus('完成。');
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    setBusy(false);
  }
});

resetButton.addEventListener('click', () => {
  input.value = '';
  selectedFile = null;
  resetOriginal();
  clearResult();
  setStatus('');
});

function setBusy(isBusy) {
  colorizeButton.disabled = isBusy || !selectedFile;
  resetButton.disabled = isBusy || !selectedFile;
  colorizeButton.textContent = isBusy ? '上色中...' : '开始上色';
}

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle('error', isError);
}

function resetOriginal() {
  originalFrame.classList.add('empty');
  originalFrame.innerHTML = '<span>原图预览</span>';
  colorizeButton.disabled = true;
  resetButton.disabled = true;
}

function clearResult() {
  resultFrame.classList.add('empty');
  resultFrame.innerHTML = '<span>彩色结果</span>';
  downloadLink.removeAttribute('href');
  downloadLink.classList.add('hidden');
}
