import { HeroStage } from './hero-stage.jsx'
import { UsageStage } from './usage-stage.jsx'
import { StepsStage } from './steps-stage.jsx'
import { GuideStage } from './guide-stage.jsx'
import { DestinationsStage } from './destinations-stage.jsx'
import { HandoffStage } from './handoff-stage.jsx'
import ActivityIcon from '../components/activity-icon.jsx'
import JourneyShowcase from '../components/journey-showcase.jsx'
import { passport, bagTag, boardingPass, sim, map, camera, compass } from '../components/media.js'

export function Landing() {
  return (
    <>
      <div className={"html-embed w-embed"} />
      <div data-w-id={"4f4dc387-c1ab-f442-56b8-659c38a6db07"} style={{"opacity":"0"}} className={"progress-bar-wrapper"}>
        <div className={"progress-bar"}>
          <div className={"progress-bar-part"}>
            <div className={"progress-ping"}>
              <div data-w-id={"c11c5423-835f-6098-1be2-3598c69d863a"} className={"progress-ping-inner pi1"} />
            </div>
            <div className={"progress-bar-line"}>
              <div className={"progress-bar-fill f1"} />
            </div>
          </div>
          <div className={"progress-bar-part"}>
            <div className={"progress-ping"}>
              <div style={{"opacity":"1"}} className={"progress-barrier"} />
              <div data-w-id={"f904c5bb-4843-d334-282d-e999b1d92ff1"} className={"progress-ping-inner pi2"} />
            </div>
            <div className={"progress-bar-line"}>
              <div style={{"display":"none"}} className={"progress-bar-fill f2"} />
            </div>
          </div>
          <div className={"progress-bar-part"}>
            <div className={"progress-ping"}>
              <div data-w-id={"d070964d-512b-922c-69b6-c0f658e8b89b"} className={"progress-ping-inner pi3"} />
            </div>
            <div className={"progress-bar-line"}>
              <div style={{"display":"none"}} className={"progress-bar-fill f3"} />
            </div>
          </div>
          <div className={"progress-bar-part"}>
            <div className={"progress-ping"}>
              <div data-w-id={"442fea94-4c52-12ca-bb6c-b3fabf902d81"} className={"progress-ping-inner pi4"} />
            </div>
            <div className={"progress-bar-line"}>
              <div style={{"display":"none"}} className={"progress-bar-fill f4"} />
            </div>
          </div>
          <div className={"progress-bar-part"}>
            <div className={"progress-ping"}>
              <div data-w-id={"e40152c9-48ac-9060-351c-6242ffc365ca"} className={"progress-ping-inner pi5"} />
            </div>
            <div className={"progress-bar-line"}>
              <div style={{"display":"none"}} className={"progress-bar-fill f5"} />
            </div>
          </div>
          <div className={"progress-bar-part"}>
            <div className={"progress-ping"}>
              <div data-w-id={"e3c7cf48-3060-5cab-2d1e-5c6ea45cccfb"} className={"progress-ping-inner pi6"} />
            </div>
            <div className={"progress-bar-line"}>
              <div style={{"display":"none"}} className={"progress-bar-fill f6"} />
            </div>
          </div>
        </div>
        <div className={"scroll-prompts-all"}>
          <div data-w-id={"9e892032-a998-9001-6a3f-852dc441ccab"} className={"scroll-prompt-wrapper spw1"}>
            <div style={{"WebkitTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","MozTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","msTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","transform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)"}} className={"scroll-prompt-intro"}>
              <div className={"scroll-prompt-undercircle"} />
              <a href={"#meter"} className={"scroll-prompt-btn w-inline-block"}>
                <div>{"데이터 사용량"}</div>
                <div className={"scroll-prompt-ico"}>
                  <div className={"ico scroll w-embed"}>
                    <svg viewBox={"0 0 16 16"}>
                      {"\n  "}
                      <path fill={"CurrentColor"} d={"M7.37 10.72a1 1 0 0 1 0-1.36l4-4.08a.94.94 0 0 1 1.33 0 1 1 0 0 1 0 1.36l-4 4.08a1 1 0 0 1-1.33 0z"} />
                      {"\n  "}
                      <path fill={"CurrentColor"} d={"M3.28 5.28a.94.94 0 0 1 1.33 0l4.1 4.08a1 1 0 0 1 0 1.36 1 1 0 0 1-1.34 0L3.28 6.64a1 1 0 0 1 0-1.36z"} />
                      {"\n"}
                    </svg>
                  </div>
                </div>
              </a>
            </div>
          </div>
          <div data-w-id={"9b625072-f23e-86ae-dade-3738f4de6847"} className={"scroll-prompt-wrapper spw3"}>
            <div style={{"WebkitTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","MozTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","msTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","transform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)"}} className={"scroll-prompt-intro"}>
              <div className={"scroll-prompt-undercircle"} />
              <a href={"#prepare"} className={"scroll-prompt-btn w-inline-block"}>
                <div>{"eSIM 준비"}</div>
                <div className={"scroll-prompt-ico"}>
                  <div className={"ico scroll w-embed"}>
                    <svg viewBox={"0 0 16 16"}>
                      {"\n  "}
                      <path fill={"CurrentColor"} d={"M7.37 10.72a1 1 0 0 1 0-1.36l4-4.08a.94.94 0 0 1 1.33 0 1 1 0 0 1 0 1.36l-4 4.08a1 1 0 0 1-1.33 0z"} />
                      {"\n  "}
                      <path fill={"CurrentColor"} d={"M3.28 5.28a.94.94 0 0 1 1.33 0l4.1 4.08a1 1 0 0 1 0 1.36 1 1 0 0 1-1.34 0L3.28 6.64a1 1 0 0 1 0-1.36z"} />
                      {"\n"}
                    </svg>
                  </div>
                </div>
              </a>
            </div>
          </div>
          <div data-w-id={"b2f04f7a-264a-ad30-2700-751f5241d4d4"} className={"scroll-prompt-wrapper spw4"}>
            <div style={{"WebkitTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","MozTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","msTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","transform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)"}} className={"scroll-prompt-intro"}>
              <div className={"scroll-prompt-undercircle"} />
              <a href={"#board"} className={"scroll-prompt-btn w-inline-block"}>
                <div>{"사용 방법"}</div>
                <div className={"scroll-prompt-ico"}>
                  <div className={"ico scroll w-embed"}>
                    <svg viewBox={"0 0 16 16"}>
                      {"\n  "}
                      <path fill={"CurrentColor"} d={"M7.37 10.72a1 1 0 0 1 0-1.36l4-4.08a.94.94 0 0 1 1.33 0 1 1 0 0 1 0 1.36l-4 4.08a1 1 0 0 1-1.33 0z"} />
                      {"\n  "}
                      <path fill={"CurrentColor"} d={"M3.28 5.28a.94.94 0 0 1 1.33 0l4.1 4.08a1 1 0 0 1 0 1.36 1 1 0 0 1-1.34 0L3.28 6.64a1 1 0 0 1 0-1.36z"} />
                      {"\n"}
                    </svg>
                  </div>
                </div>
              </a>
            </div>
          </div>
          <div data-w-id={"52cdce9f-9922-5ed2-40f2-2a499c8adbd7"} className={"scroll-prompt-wrapper spw5"}>
            <div style={{"WebkitTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","MozTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","msTransform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","transform":"translate3d(0, 0, 0) scale3d(0, 0, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)"}} className={"scroll-prompt-intro"}>
              <div className={"scroll-prompt-undercircle"} />
              <a href={"#places"} className={"scroll-prompt-btn w-inline-block"}>
                <div>{"여행지 선택"}</div>
                <div className={"scroll-prompt-ico"}>
                  <div className={"ico scroll w-embed"}>
                    <svg viewBox={"0 0 16 16"}>
                      {"\n  "}
                      <path fill={"CurrentColor"} d={"M7.37 10.72a1 1 0 0 1 0-1.36l4-4.08a.94.94 0 0 1 1.33 0 1 1 0 0 1 0 1.36l-4 4.08a1 1 0 0 1-1.33 0z"} />
                      {"\n  "}
                      <path fill={"CurrentColor"} d={"M3.28 5.28a.94.94 0 0 1 1.33 0l4.1 4.08a1 1 0 0 1 0 1.36 1 1 0 0 1-1.34 0L3.28 6.64a1 1 0 0 1 0-1.36z"} />
                      {"\n"}
                    </svg>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
      <div data-w-id={"30058c39-3100-7137-4814-3a4c0f409245"} className={"custom-pointer-wrapper no-events"}>
        <div className={"power-of-lang-pointer"}>
          <div className={"pointer p1"}>
            <img src={"/assets/5e3884b717ebc57be9c8694c_ill-pointer-1.svg"} alt={""} />
          </div>
          <div style={{"WebkitTransform":"translate3d(0, 0, 0) scale3d(0.7, 0.7, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","MozTransform":"translate3d(0, 0, 0) scale3d(0.7, 0.7, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","msTransform":"translate3d(0, 0, 0) scale3d(0.7, 0.7, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","transform":"translate3d(0, 0, 0) scale3d(0.7, 0.7, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)"}} className={"pointer p2"}>
            <img src={"/assets/5e3884b717ebc5004ac86950_ill-pointer-2.svg"} alt={""} />
          </div>
          <div style={{"WebkitTransform":"translate3d(0, 0, 0) scale3d(0.7, 0.7, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","MozTransform":"translate3d(0, 0, 0) scale3d(0.7, 0.7, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","msTransform":"translate3d(0, 0, 0) scale3d(0.7, 0.7, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)","transform":"translate3d(0, 0, 0) scale3d(0.7, 0.7, 1) rotateX(0) rotateY(0) rotateZ(0) skew(0, 0)"}} className={"pointer p3"}>
            <img src={"/assets/5e3884b717ebc5e29fc8696c_ill-pointer-3.svg"} alt={""} />
          </div>
        </div>
      </div>
      <nav data-w-id={"8e018347-3c40-4a60-9583-ce540f7eb5a7"} style={{"opacity":"0"}} className={"nav roam-header"} aria-label="주요 메뉴">
        <a href="#top" className="logo-wrapper roam-brand w-inline-block" aria-label="로밍픽 처음으로">
          <span className="roam-signal" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="roam-brand-text">로밍픽</span>
          <span className="header-brand-caption">해외여행 eSIM</span>
        </a>
        <div className={"nav-btns-wrapper"}>
          <div className={"btn-wrapper"}>
            <div data-w-id={"81f1b29b-3176-d916-083b-f2e2cdf1c8c7"} style={{"opacity":"0"}} className={"chip-element-wrapper-2 sw4 board-exclude"}>
              <div data-delay={"200"} data-hover={"true"} data-w-id={"81f1b29b-3176-d916-083b-f2e2cdf1c8c8"} className={"chip-dropdown-3 w-dropdown"}>
                <div className={"chip-dd-3-togle w-dropdown-toggle"}>
                  <span className="header-destination-icon"><ActivityIcon activity="map" /></span>
                  <div>{"목적지"}</div>
                  <svg className="header-destination-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
                </div>
                <nav data-w-id={"81f1b29b-3176-d916-083b-f2e2cdf1c8cc"} className={"chip-dd-3-list w-dropdown-list"}>
                  <span className="header-menu-label">어디로 떠나시나요?</span>
                  <a href="#meter" data-plan-country="th" className={"chip-dropdown-3-link w-dropdown-link"}><span>태국</span><small aria-hidden="true">TH</small></a>
                  <a href="#meter" data-plan-country="vn" className={"chip-dropdown-3-link w-dropdown-link"}><span>베트남</span><small aria-hidden="true">VN</small></a>
                  <a href="#meter" data-plan-country="jp" className={"chip-dropdown-3-link w-dropdown-link"}><span>일본</span><small aria-hidden="true">JP</small></a>
                  <a href="#meter" data-plan-country="us" className={"chip-dropdown-3-link w-dropdown-link"}><span>미국</span><small aria-hidden="true">US</small></a>
                </nav>
              </div>
            </div>
            <a href="#meter" data-open-plans className={"btn primary w-inline-block"} rel="noopener noreferrer">
              <div>요금제 비교</div>
            </a>
          </div>
          <div className={"hidden w-embed w-script"}>
            {"\n"}
          </div>
        </div>
      </nav>
      <div className="main-content">
        <HeroStage />
        <UsageStage />
        <StepsStage />
        <GuideStage />
        <JourneyShowcase />
        <DestinationsStage />
        <HandoffStage />
      </div>
      <div data-w-id={"1063e514-d901-ef6b-7876-5666e0be3630"} style={{"display":"none"}} className={"footer roam-footer-shell"}>
        <div data-w-id={"18ccd103-5a0f-5152-3878-175aaa5cdb04"} className={"reel-video-wrapper"} id="guide">
          <div className={"reel-video-sun-wrapper"}>
            <div className={"reel-video-sun"}>
              <div className={"reel-video-sun-inner"} />
              <div className={"reel-video-sun-inner alt"} />
            </div>
          </div>
          <div className={"reel-video-logo-wrapper"}>
            <div className={"reel-logo mb-normal"}>
              <div className={"logo-embed w-embed"}>
                <ActivityIcon activity="device" />
              </div>
            </div>
            <div className="guide-stage-eyebrow">로밍픽 이용 가이드</div>
            <h2 className={"p-huge p-bold guide-stage-heading"}>eSIM 설치와<br />연결 가이드</h2>
          </div>
          <div className={"reel-video-palm-wrapper"}>
            <div className={"reel-video-dots"}>
              <img src={sim} alt={""} className={"svg"} />
            </div>
            <div className={"reel-video-waves"}>
              <img src={passport} alt={""} className={"svg"} />
            </div>
            <div className={"reel-video-palm vp1"}>
              <img src={map} alt={""} />
            </div>
            <div className={"reel-video-palm vp2"}>
              <img src={camera} alt={""} />
            </div>
            <div className={"reel-video-palm vp3"}>
              <img src={compass} alt={""} />
            </div>
            <div className={"reel-video-palm vp4"}>
              <img src={bagTag} alt={""} />
            </div>
            <div className={"reel-video-palm vp5"}>
              <img src={boardingPass} alt={""} />
            </div>
          </div>
          <div className={"reel-video-tabs-wrapper"}>
            <div className={"lmtr-narrow"}>
              <div className={"reel-video"}>
                <div data-duration-in={"300"} data-duration-out={"100"} data-current={"Tab 1"} data-easing={"ease"} className={"reel-video-tabs w-tabs"}>
                  <div className={"reel-video-tabs-content mb-normal w-tab-content"}>
                    <div data-w-tab={"Tab 1"} className={"reel-video-tab-pane w-tab-pane w--tab-active"}>
                      <div className={"intro-video"}>
                        <div className="reel-video-screen roam-guide-cover" aria-hidden="true"><span className="guide-panel-kicker">01 · 출국 전 설치</span><strong>출국 전에,<br />eSIM을 설치하세요.</strong><small>QR 코드를 준비하고 설치 방법을 확인하세요.</small><i>01</i></div>
                        <div id={"reel-video-1"} style={{"display":"none","opacity":"0"}} className={"video-dynamic-wrapper"}><div className="roam-guide-content"><div className="guide-panel-heading"><span>01 · 출국 전 설치</span><h3>QR 코드로 eSIM 추가</h3></div><ol><li>지원 기기인지 먼저 확인하세요.</li><li>Wi-Fi에 연결하고 셀룰러 설정을 여세요.</li><li>eSIM 추가를 선택하고 받은 QR 코드를 스캔하세요.</li></ol></div></div>
                        <div data-w-id={"64853b04-920d-bc47-dc31-3bdd3bbb6daa"} className={"reel-video-play-button-wrapper"}>
                          <div className={"video-btn-1"}>
                            <div className={"ico-video-btn w-embed"}>
                              <svg xmlns={"http://www.w3.org/2000/svg"} viewBox={"0 0 35.75 40.45"}>
                                {"\n  "}
                                <path fill={"CurrentColor"} d={"M4.05 40.09a2.7 2.7 0 01-4-2.34V2.7a2.7 2.7 0 014-2.33L34.4 17.89a2.69 2.69 0 010 4.67z"} />
                                {"\n"}
                              </svg>
                            </div>
                          </div>
                        </div>
                       
                      </div>
                    </div>
                    <div data-w-tab={"Tab 2"} className={"reel-video-tab-pane w-tab-pane"}>
                      <div className={"intro-video"}>
                        <div className="reel-video-screen roam-guide-cover" aria-hidden="true"><span className="guide-panel-kicker">02 · 현지 연결</span><strong>도착하면,<br />데이터를 켜세요.</strong><small>여행용 eSIM으로 데이터 회선을 바꿔주세요.</small><i>02</i></div>
                        <div id={"reel-video-2"} style={{"display":"none","opacity":"0"}} className={"video-dynamic-wrapper"}><div className="roam-guide-content"><div className="guide-panel-heading"><span>02 · 현지 연결</span><h3>여행용 데이터로 전환</h3></div><ol><li>목적지에 도착하면 여행용 eSIM을 켜세요.</li><li>셀룰러 데이터에 여행용 eSIM을 지정하세요.</li><li>데이터 로밍 설정은 요금제 안내를 확인하세요.</li></ol></div></div>
                        <div data-w-id={"7f7d0384-bb08-e0e7-18a2-f743548ce1c9"} className={"reel-video-play-button-wrapper"}>
                          <div className={"video-btn-2"}>
                            <div className={"ico-video-btn w-embed"}>
                              <svg xmlns={"http://www.w3.org/2000/svg"} viewBox={"0 0 35.75 40.45"}>
                                {"\n  "}
                                <path fill={"CurrentColor"} d={"M4.05 40.09a2.7 2.7 0 01-4-2.34V2.7a2.7 2.7 0 014-2.33L34.4 17.89a2.69 2.69 0 010 4.67z"} />
                                {"\n"}
                              </svg>
                            </div>
                          </div>
                        </div>
                        <div className={"reel-video-description alt"}>
                          <div className={"p-large mb-normal"}>{"현지에서 데이터 회선을 여행용 eSIM으로 바꾸세요."}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className={"reel-video-tabs-menu w-tab-menu"}>
                    <a data-w-tab={"Tab 1"} className={"reel-video-tab-link w-inline-block w-tab-link w--current"}>
                      <div className={"p-large p-bold"}>{"출국 전 설치"}</div>
                    </a>
                    <a data-w-tab={"Tab 2"} className={"reel-video-tab-link w-inline-block w-tab-link"}>
                      <div className={"p-large p-bold"}>{"현지 연결"}</div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={"footer-content roam-footer"}>
          <div className="roam-footer-heading">
            <div>
              <span className="roam-footer-eyebrow">출국 전 확인하세요</span>
              <h2>여행 데이터,<br /><span>미리 준비하세요.</span></h2>
            </div>
            <p>요금제와 예상 사용량을 확인해 보세요.<br />eSIM 설치 방법도 안내해 드려요.</p>
          </div>
          <nav className="roam-footer-links" aria-label="여행 준비 바로가기">
            <a href="#meter" data-open-plans className="roam-footer-card roam-footer-plans">
              <span className="roam-footer-card-icon"><ActivityIcon activity="map" /></span>
              <h3>내 여행에 맞는 요금제</h3>
              <p>목적지와 일정에 맞춰<br />필요한 데이터만 골라보세요.</p>
              <span className="roam-footer-card-action">요금제 비교</span>
            </a>
            <a href="#usage" className="roam-footer-card">
              <span className="roam-footer-card-icon"><ActivityIcon activity="tethering" /></span>
              <h3>얼마나 필요할지 궁금하다면</h3>
              <p>지도, 사진, 영상 사용량으로<br />나에게 필요한 용량을 알아보세요.</p>
              <span className="roam-footer-card-action">사용량 계산</span>
            </a>
            <a href="#guide" className="roam-footer-card">
              <span className="roam-footer-card-icon"><ActivityIcon activity="device" /></span>
              <h3>처음 쓰는 eSIM도 쉽게</h3>
              <p>출국 전 설치부터 현지 연결까지<br />한 단계씩 확인해 보세요.</p>
              <span className="roam-footer-card-action">설치 가이드</span>
            </a>
          </nav>
          <div className="roam-footer-bottom">
            <div className="roam-footer-brand">
              <div className="roam-brand logo-wrapper">
                <span className="roam-signal" aria-hidden="true"><i /><i /><i /><i /></span>
                <span className="roam-brand-text">로밍픽</span>
              </div>
              <span>해외여행 eSIM 요금제 비교</span>
            </div>
            <div data-w-id={"143f7e52-0f46-77b8-26bd-20f403530ebf"} className={"flex-h-ac-js copyright"}>
              <div className={"ico-copyright mr-small"} aria-hidden="true">
              </div>
              <div className="roam-footer-credit">
                <span>로밍픽 eSIM 비교 데모</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
