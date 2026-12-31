import { useRef } from 'react';
import './DesktopDownload.css';

import release from '../../motion/desktop-release.json';

const releasePage = 'https://github.com/JfAnY-tn/motionkit-releases/releases';
const base = releasePage + '/download/v' + release.version;
const systems = {
  'win32-x64': ['Windows', 'Windows 10 / 11 · x64'],
  'darwin-arm64': ['Mac · Apple 芯片', 'macOS 13+ · M 系列'],
  'darwin-x64': ['Mac · Intel', 'macOS 13+ · Intel 处理器'],
};

function DownloadIcon() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>
  </svg>;
}

function PlatformIcon({windows}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="currentColor">
    <path d={windows ? 'M2 4.8 10.2 3.7v7.5H2zm9.6-1.3L22 2v9.2H11.6zM2 12.6h8.2v7.5L2 19zm9.6 0H22V22l-10.4-1.6z'
      : 'M17.2 1c.2 2.7-2.3 5.2-4.7 5.1-.3-2.3 2.1-4.9 4.7-5.1ZM20.8 8.4c-3.7 2.2-3.2 7.1.6 8.6-1.1 2.4-2.9 6-5.1 6-1.6 0-2.1-1-4.1-1-1.9 0-2.7 1-4 1-2.5 0-6-5.5-6-10.1 0-4.1 2.7-6.6 5.8-6.6 1.7 0 3 1 4.1 1 1.2 0 2.6-1.1 4.4-1.1 1.6 0 3.3.8 4.3 2.2Z'} />
  </svg>;
}

export default function DesktopDownload() {
  const ref = useRef(null);
  return (
    <>
      <button className="mk-download" aria-haspopup="dialog" onClick={() => ref.current.showModal()}>
        <DownloadIcon/>下载桌面版
      </button>
      <dialog ref={ref} aria-labelledby="mk-title" className="mk-dialog"
        onClick={event => { if(event.target === event.currentTarget) ref.current.close(); }}>
        <div className="mk-inner">
          <button className="mk-close" aria-label="关闭下载窗口" onClick={() => ref.current.close()}>×</button>
          <div className="mk-version">MOTIONKIT　/　V{release.version}　测试版</div>
          <h3 id="mk-title">下载帧集桌面版</h3>
          <p>内置 350 款动效。粘贴文案挑选包装，导入 SRT 点亮重点词，或用智能拉片导出分镜和 EDL 标记。支持批量导出透明 MOV、MP4 和 PNG 序列。</p>
          <div className="mk-systems">
            {release.files.map(({platform,name,bytes}) =>
              <a key={platform} href={base + '/' + name} download={name} rel="noreferrer">
                <PlatformIcon windows={platform === 'win32-x64'}/>
                <span><strong>{systems[platform][0]}</strong><small>{systems[platform][1]}</small></span>
                <span className="mk-size">{Math.round(bytes / 1e6)} MB</span>
                <DownloadIcon/>
              </a>)}
          </div>
          <p>升级前请退出帧集，保留原资料库。Windows 请完整解压后打开 MotionKit.exe。Mac 可在「关于本机」查看芯片，解压后将 MotionKit.app 拖到「应用程序」。</p>
          <p className="mk-note">Windows 版未做发布者签名。Mac 版未经真机验证，尚无 Apple 开发者签名和公证，系统可能阻止打开。</p>
          <a className="mk-release" href={releasePage + '/tag/v' + release.version} target="_blank" rel="noreferrer">在 GitHub 查看版本说明与校验值 ↗</a>
        </div>
      </dialog>
    </>
  );
}
