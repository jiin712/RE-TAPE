RE:TAPE — STEP 10 Kitsch Pop Edition Player (Minimal Retro · Christmas · Underwater kept)

실행 (Chrome, 인터넷 연결 필요)
  file:// 로 열면 GLB 로딩과 YouTube 임베드(Referer 확인, 오류 153)가 모두 실패합니다.
  이 폴더에서 로컬 서버를 켜고 http://localhost 로 여세요.
    python -m http.server 8000      →  http://localhost:8000
  YouTube 플레이어의 origin 은 실행 중인 주소(location.origin)로 자동 설정됩니다.

claude.ai 게시 페이지에서는
  샌드박스 보안 정책이 youtube.com 스크립트/iframe/요청을 막기 때문에 YouTube 기능이 동작하지 않습니다.
  (3D·패널은 동작, URL 로드 시 패널 안에 안내 문구 표시) → 로컬 서버나 직접 배포한 사이트에서 사용하세요.

영상 정보 (선택: YouTube Data API v3)
  기본: oEmbed 로 제목·채널을 조회하고, 영상 길이는 공식 플레이어(getDuration)에서 가져옵니다.
  oEmbed 가 막히거나 실패하면 Track Title 을 직접 입력할 수 있습니다.
  Data API 를 쓰려면 retape.config.example.js 를 retape.config.js 로 복사해 키를 넣으세요.
  (키는 HTML 에 하드코딩하지 않으며, HTTP referrer 제한을 꼭 걸어 주세요.)

구성
  index.html                 단일 페이지 (Three.js 0.170 / GSAP 3.12.5 / 폰트: jsDelivr CDN, YouTube IFrame API)
  RETAPE_Minimal_Retro.glb   STEP 01 모델 (수정 없음)
  retape.config.example.js   선택 설정 예시 (API 키)

STEP 05 연결용 API  (window.RETAPE)
  tapeData                    { selectedSide, sides: { A:{url,videoId,videoTitle,customTitle,channel,duration,status}, B:{…} } }
  canInsert                   선택된 면이 READY 이상인지
  yt.play() / pause() / stop() / seekTo(s) / load(id) / getCurrentTime() / getDuration() / getPlayerState() / setVolume(0-100)
  이벤트 (RETAPE.bus): playback:state {state: READY|PLAYING|PAUSED|BUFFERING|ENDED|ERROR|AUTOPLAY_BLOCKED, side, videoId, time}
                      track:loading · track:ready · track:error · track:title · track:cleared · tape:side · tape:url
                      panel:open · panel:close · tape:click · mode
  labels.update('A'|'B')      라벨 캔버스 갱신 (제목 영역만)

STEP 05 — 조작
  3D 버튼 클릭/터치: PLAY · PAUSE · STOP · REW(10초, 길게 누르면 반복) · FF(10초, 길게 누르면 반복) · EJECT
  볼륨 휠(오른쪽 측면): 드래그(위/오른쪽 = 크게), 클릭 = +10%, 마우스 휠
  키보드(3D 화면에 포커스): Space/K 재생·일시정지 · S 정지 · J/← 되감기 · L/→ 빨리감기 · E 배출 · ↑/↓ 볼륨
  보조 컨트롤 바: Tab 키로 포커스하면 화면 상단에 HTML 버튼이 나타납니다.

STEP 05 — 상태 (서로 독립)
  RETAPE.mech.state   IDLE · SELECTING · INSERTING · LID_CLOSING · INSERTED · LID_OPENING · EJECTING
  RETAPE.pb.state     EMPTY · READY · PLAY_REQUESTED · PLAYING · PAUSED · BUFFERING · STOPPED · ENDED · ERROR
  RETAPE.ctlState     NONE · REWINDING · FAST_FORWARDING · VOLUME_ADJUSTING
  RETAPE.state.mode   IDLE · PANEL_* · INSERT_SEQUENCE · PLAYBACK · EJECT_SEQUENCE   (화면/레이아웃)

STEP 05 — 효과음 이벤트 (STEP 07에서 Web Audio로 연결됨, 아래 참고)
  RETAPE.sfx.register('lid_close', './sfx/lid_close.mp3')   … 이름 목록:
  cassette_insert · cassette_lock · lid_close · lid_open · button_play · button_pause · button_stop
  button_rewind · button_fast_forward · button_eject · cassette_release · volume_adjust
  모든 시점에 RETAPE.bus 'sfx' 이벤트 {name} 도 발생합니다.

claude.ai 게시 페이지에서는 YouTube 플레이어가 차단되므로 INSERT & PLAY 가 활성화되지 않습니다(조건: 플레이어 준비 완료).

STEP 06 — 디자인 스튜디오
  진입: 상단 CUSTOMIZE 또는 Music 패널의 Customize 탭 (재생 중이면 일시정지 → 배출 → 분리)
  종료: APPLY DESIGN(반삽입 상태로 복귀) · X / ESC(변경이 있으면 Apply & Exit / Discard / Continue)
  단축키: Ctrl/Cmd+Z 실행 취소 · Ctrl/Cmd+Shift+Z 또는 Ctrl+Y 다시 실행 · 2D 편집기에서 화살표 이동, Delete 삭제

  RETAPE.customization   디자인 데이터 (음악 데이터 RETAPE.tapeData 와 분리)
  RETAPE.customize       enter() · apply() · cancel() · discard() · undo() · redo() · selectCat() · showView('A'|'B'|'reset')
  RETAPE.custom.state    CLOSED · ENTERING · ACTIVE · APPLYING · EXITING
  이벤트: customize:state · design:change
  계층(편집 중): Scene ─ Customize_Position_Group ─ Customize_Rotation_Group ─ Tape_Root (실제 Tape_Root를 그대로 옮김)

  재질 표현 메모 (Three.js MeshPhysicalMaterial)
  · Glitter: 셰이더 파티클이 아니라 쉘 표면의 노멀맵 플레이크 + 클리어코트. 밀도는 10단계로 텍스처를 다시 만듭니다.
  · Pearl / Holographic: 박막 간섭(iridescence) 기반. 홀로그램은 회절 패턴 두께맵으로 각도에 따라 색이 변합니다.
  · 투명 재질: 투과(transmission) 렌더 패스. 투명 쉘 뒤의 투명 창은 한 단계 낮은 품질로 합성될 수 있습니다.
  추가 폰트(jsDelivr): Fraunces(Serif) · Varela Round(Rounded Sans) · Righteous(Retro Display). 한글/일본어는 시스템 폰트로 대체.

STEP 07 — MY TAPES 컬렉션
  열기: 상단 MY TAPES (재생 중이어도 배출·정지하지 않음)
    · 데스크톱: 공식 YouTube 영상이 패널 아래 영역으로 옮겨져 계속 보이며 재생됩니다.
    · 모바일(바텀 시트): 영상을 보이게 둘 공간이 없어 음악을 일시정지합니다.
  저장: Music 패널 SAVE TO MY TAPES · Customize 패널 SAVE TAPE · MY TAPES 패널 SAVE CURRENT TAPE
    · 저장된 테이프를 수정한 경우: UPDATE TAPE(같은 항목 수정) / SAVE AS NEW TAPE(새 ID)
  카드 선택 → LOAD TAPE · EDIT · RENAME · DUPLICATE · DELETE
  검색(이름, SIDE A/B 제목, 채널) · 정렬(Recently Added / Recently Edited / Name A–Z / Z–A)
  LOAD TAPE: 이미지·라벨을 먼저 모두 준비 → 재생 중이면 정지 → STEP 05 배출 → 기존 카세트가 가이드 밖으로 빠져 사라짐
             → 새 카세트 등장 → 반삽입 위치로 정렬 → 패널 닫힘. 자동 재생 없음. 미저장 변경이 있으면
             Save your changes? (SAVE & CONTINUE / DISCARD CHANGES / CANCEL) 를 먼저 묻습니다.

STEP 07 — 저장 위치 (로그인·서버 없음, 이 브라우저 안에서만)
  IndexedDB "retape-collection" v1
    tapes  : 카세트 레코드 (schemaVersion, id, name, description, createdAt, updatedAt, theme, thumbnailAssetId,
             music{selectedSide,A,B}, customization{shell,reels,labels{A,B}}(STEP 06 구조 그대로), environment{themeId,settings,floatingObjects}, assetReferences)
    assets : 업로드 이미지와 썸네일 Blob (WebP, 투명도 유지). 여러 테이프가 공유하는 이미지는 마지막 참조가 지워질 때만 삭제.
  LocalStorage "retape.settings.v1" : 볼륨, 효과음 ON/OFF·볼륨·음소거, 정렬 방식, 마지막 테이프 ID, 마지막 면
  저장은 하나의 트랜잭션으로 처리되어, 실패(용량 부족 등) 시 기존 컬렉션은 바뀌지 않습니다.
  브라우저의 사이트 데이터 삭제나 저장 공간 정리로 지워질 수 있으니 EXPORT COLLECTION 으로 백업하세요.
  스키마가 바뀌면 index.html 의 MIGRATIONS 에 단계별 변환을 추가합니다 (새 버전 백업은 거부).

STEP 07 — 백업 (EXPORT / IMPORT COLLECTION)
  RETAPE_Collection_YYYY-MM-DD.zip = retape-collection.json + assets/<id>.webp (이미지 파일 포함)
  가져오기: 기존 컬렉션에 병합 (삭제 없음). 같은 ID는 새 ID로, 이미지 ID 충돌도 새 ID로 바꿔 저장.
            형식·스키마 버전·이미지 바이트(PNG/JPEG/WebP)·크기·디코딩·CRC 를 검사하고, 데이터는 텍스트로만 표시합니다.

STEP 07 — SIDE A / B 와 FLIP TAPE
  재생 중 NOW PLAYING 줄의 FLIP TO SIDE B/A 버튼(또는 키보드 F): 정지 → 덮개 열림 → 카세트 분리 → 카세트 자체의 세로축(테이프
  노출부·허브가 아래/스핀들 쪽에 그대로 남는 축)으로 180° 회전 → 재삽입 → 덮개 닫힘 → 반대 면 영상 준비(자동 재생 없음).
  빈 면이면 "SIDE B is empty. Add a track to this side." 와 ADD TRACK(배출 후 그 면의 Music 패널 열기).
  Music 패널에서 다른 면을 고르고 INSERT & PLAY 하면 넣기 전에 카세트를 뒤집습니다.
  면별로 영상 ID·제목·시간·길이·라벨·LCD 표기·릴 방향·감긴 양이 따로 동기화됩니다. A면이 끝나도 B면은 자동 재생되지 않습니다.
  감긴 테이프 양은 YouTube 재생 진행률을 보여 주는 시각 표현이며, 실제 테이프 길이 시뮬레이션이 아닙니다.

STEP 07 — 기계식 효과음 (Web Audio)
  첫 클릭/키 입력 전에는 오디오를 만들지 않습니다. 오른쪽 위 스피커 아이콘: ON/OFF · SFX 볼륨 · MUTE (음악 볼륨과 별개)
  기본: 짧은 합성 플레이스홀더 (파일 다운로드 없음). 리미터로 클리핑 방지, 반복 클릭 중첩 제한, 모터음은 0.3초 이하.
  내 파일로 교체: assets/sounds/ 에 파일을 넣고 retape.config.js 에
      window.RETAPE_CONFIG = { sounds: { useFiles: true } }
  기본 매핑 (index.html 의 SOUND_CONFIG 한 곳에서 관리, 필요하면 files 로 덮어쓰기):
      cassette_insert→cassette_insert.wav · cassette_lock→cassette_lock.wav · lid_close→lid_close.wav · lid_open→lid_open.wav
      button_play/pause/stop→button_click.wav · button_rewind→rewind.wav · button_fast_forward→fast_forward.wav
      button_eject→eject.wav · cassette_release→eject.wav · volume_adjust→volume_knob.wav
  불러오지 못한 파일은 RETAPE.sfx.status 에 missing 으로 표시되고 플레이스홀더가 그대로 재생됩니다.

STEP 07 — 새로고침 / 재실행
  마지막으로 사용한 저장 테이프·디자인·면, 볼륨, 효과음 설정을 복원합니다. 카세트는 반삽입, 덮개 열림, 패널은 모두 닫힘, 자동 재생 없음.
  저장되지 않은 작업은 복원 대상이 아닙니다.

STEP 07 — 상태 / API
  RETAPE.coll.state   COLLECTION_CLOSED · COLLECTION_OPENING · COLLECTION_OPEN · COLLECTION_CLOSING
  RETAPE.coll.op      null · TAPE_SAVING · TAPE_LOADING · TAPE_REPLACING · TAPE_DUPLICATING · TAPE_DELETING · SIDE_FLIPPING (한 번에 하나)
  RETAPE.state.mode   + COLLECTION_* · TAPE_SEQUENCE · FLIP_SEQUENCE
  RETAPE.mech.state   + FLIPPING · SWAPPING
  이벤트: collection:state · collection:op · tape:saved · tape:loaded · tape:applied · tape:deleted · tape:duplicated · tape:renamed
          cassette:flip · cassette:flipped · collection:exported · collection:imported · sfx · sfx:settings

STEP 08 — PLAYER DESIGN (Christmas Edition)
  선택: Customize 패널 → PLAYER DESIGN → Minimal Retro / Christmas Edition
        이 카테고리를 여는 동안 화면이 카세트에서 플레이어로 바뀌어 바로 확인할 수 있고, 다른 카테고리로 가면 카세트로 돌아옵니다.
        플레이어 디자인은 카세트 디자인·Undo 기록·MY TAPES 데이터와 별개이며, LocalStorage(playerEdition)에 저장되어 새로고침 후 복원됩니다.
  모델: 기존 RETAPE_Minimal_Retro.glb 를 그대로 사용 (Geometry · UV · 피벗 · 이름 · 계층 변경 없음, 새 GLB 없음).
        GLB 원본 재질은 수정하지 않고 보관했다가 Minimal Retro 선택 시 그대로 되돌립니다.
  Christmas 재질 (기존 메시에 메시 단위로 할당):
    MAT_Christmas_Red_Enamel     Player_Body_1  #9D292B 유광 에나멜(클리어코트), 상단면은 객체 공간 마스크로 Warm Ivory #F5E5C9,
                                 기존 앞/뒤 분할 홈(0.4 mm) 안쪽은 Antique Gold 라인
    MAT_Christmas_Ivory          모든 기계식 버튼 본체 (새틴)
    MAT_Christmas_Button_Graphics 버튼 기호 (PLAY/PAUSE/REW/FF 딥 그린, STOP/EJECT 레드)
    MAT_Christmas_Green_Knob     Volume_Knob_1  #2D624C
    MAT_Christmas_Antique_Gold   덮개 프레임 바, 경첩, 나사, 이어폰 잭, 후면 그릴 프레임, 노브 표시선  #C8A063
    MAT_Christmas_Warm_Metal     덮개 안쪽 가이드 레일 (골드가 과하지 않도록 따뜻한 실버)
    MAT_Christmas_Clear_Lid      투명 덮개 (아주 약한 웜 톤만, 투명도 유지)
    MAT_Christmas_Surface_Decals 기존 RE:TAPE 인쇄를 아이보리로 다시 칠하고 'CHRISTMAS EDITION' 표기 추가(전면 띠·후면 명판),
                                 표면에 밀착된 얇은 데칼: 상단 골드 눈송이, 전면 왼쪽 프레임·좌우 측면 아이보리 눈송이,
                                 덮개 오른쪽 아래 트리(덮개와 함께 움직임). 클릭 판정에 포함되지 않음.
  전환: 위치·회전 유지, 0.95초 색·재질 보간, 장식은 서서히 나타남. 셰이더는 로드 후 유휴 시간에 미리 컴파일되어,
        반복 전환해도 새 셰이더·메시·텍스처가 생기지 않습니다. 삽입/배출/뒤집기 중에는 대기했다가 끝나면 적용.
  재생 유지: 재생 중 전환해도 영상·재생 시간·면·볼륨·릴·감긴 양·LCD·덮개 상태가 그대로입니다 (API: RETAPE.setEdition('christmas')).
  새 에디션 추가: index.html 의 PLAYER_EDITIONS / EDITION_ROLES 에 색·재질 목표값과 장식을 추가 (모델 복제 불필요).
  배경 · 조명 · 환경 맵 · 카메라 · UI는 변경하지 않았고, 플로팅 오브젝트·파티클·다른 에디션은 만들지 않았습니다.

STEP 09 — Underwater Edition
  선택: Customize → PLAYER DESIGN → Minimal Retro / Christmas Edition / Underwater Edition (같은 카드 UI에 한 장 추가)
  같은 GLB · 같은 Geometry/UV/피벗/계층. 에디션은 레지스트리(PLAYER_EDITIONS)의 항목 하나: 메시별 재질 목표값 + 인쇄 재잉크 + 표면 데칼.
  재질 (기존 메시에 할당):
    MAT_Underwater_Transparent_Blue  Player_Body_1  실제 투과(transmission 0.8, thickness 12 mm, IOR 1.49, attenuation #257BB5 / 45 mm),
                                     거의 매끈한 표면 + 클리어코트. 내부 구조가 모델링되지 않은 본체라 완전 무색 투명이 아니라 깊은 반투명 블루.
                                     물결: 노멀만 살짝 흔드는 표면 셰이더(아래쪽일수록 조금 더), Geometry 변형 없음.
                                     기존 분할 홈 안쪽은 아쿠아 라인.
    MAT_Underwater_Aqua_Frame        덮개 프레임 바 · 경첩 (투명 아쿠아 글라스)
    MAT_Underwater_Clear_Lid         투명 덮개 (거의 무색, 아주 옅은 시안)
    MAT_Underwater_Glass_Buttons     반투명 젤리 버튼: REW/FF #78BCE5 · PLAY 오션 블루 · STOP #C4B7ED · PAUSE/EJECT #A5E6EF
    MAT_Underwater_Button_Symbols    진한 버튼은 흰 기호, 밝은 버튼(PAUSE/EJECT)은 #1D5F8C 기호
    MAT_Underwater_Volume_Knob       투명 아쿠아 노브 (표시선은 쿨 실버)
    MAT_Underwater_Cool_Silver       나사 · 잭 · 그릴 프레임 · 가이드 레일 · 메커니즘 플레이트
    MAT_Underwater_Compartment       카세트 뒤 내부 벽을 밝은 아쿠아로 (겹친 투명 재질 뒤가 어둡지 않게)
    MAT_Underwater_Surface_Decals    RE:TAPE 인쇄를 밝은 아쿠아 화이트로 + UNDERWATER EDITION 표기(전면 띠 · 후면 명판)
    MAT_Underwater_Bubble_Details    작은 기포 인쇄: 전면 좌/우 프레임, 상단(물방울 아이콘), 좌/우 측면, 후면
    MAT_Underwater_Jellyfish_Decal   덮개 오른쪽 아래 해파리 라인아트 (라벨·릴을 피함, 덮개와 함께 움직임)
  전환: 다른 에디션 → Underwater 는 기존 에디션을 원래 모습으로 되돌린 뒤(0.5초) 새 에디션을 페이드 인(0.95초).
        투과율은 색보다 늦게 올라가서 본체가 순간적으로 사라지지 않습니다. 장식은 항상 한 에디션 것만 보입니다.
  Christmas Edition 은 STEP 08 결과와 픽셀 단위로 같음을 확인했습니다 (최대 차이 2/255).
  성능: 투과 패스는 투명 덮개 때문에 이미 돌고 있어 본체 투과로 패스가 늘지 않습니다. 기포는 텍스처 몇 장(구체 메시 없음).

STEP 10 — Kitsch Pop Edition
  선택: Customize → PLAYER DESIGN → Kitsch Pop (네 번째 카드). 같은 GLB · Geometry · UV · 피벗 · 계층.
  재질 (기존 메시에 할당):
    MAT_Kitsch_Hot_Pink_Shell      Player_Body_1  핫핑크 투명 젤리(transmission 0.74, attenuation #FF2299), 상단면은 버블검 핑크, 분할 홈은 레몬 라인
    MAT_Kitsch_Transparent_Frame   덮개 프레임 바 · 경첩 (투명 버블검 핑크)
    MAT_Kitsch_Clear_Lid           투명 덮개 (아주 옅은 핑크)
    MAT_Kitsch_*_Button            REW 시안 · PLAY 라임 · FF/EJECT 옐로 · STOP 핑크 · PAUSE 퍼플 (젤리, 기호는 흰색/진한 보라로 가독성 유지)
    MAT_Kitsch_Yellow_Knob         #FFE52B 유광 젤리 노브, 표시선 핫핑크
    MAT_Kitsch_Jelly_Plastic       가이드 레일(연핑크), 그릴 프레임(라벤더), 나사·잭(시안 아노다이즈), 카세트 뒤 내부 벽(밝은 핑크)
    MAT_Kitsch_Surface_Graphics    RE:TAPE 인쇄를 화이트 + 글자별 캔디 컬러 워드마크로, 'KITSCH POP · PLAY IT LOUD' / 'RT-01 KITSCH POP EDITION'
    MAT_Kitsch_Sticker_Decals      비닐 스티커 시트(흰 다이컷 테두리, 얇은 그림자, 광택 클리어코트, 일부 에어브러시·하프톤)
    MAT_Kitsch_Checkerboard        하단 체커 패치
  스티커 구성 (면마다 시트 한 장 = 평면 하나 + 텍스처 하나, 총 8장):
    덮개(함께 열림): 왼쪽 위 큰 옐로 별(스마일), 오른쪽 위 무지개+구름, 왼쪽 아래 레트로 꽃+스마일+체리, 오른쪽 아래 통통한 하트+반짝임+캔디,
                    아래 가장자리 핑크/화이트 체커, 가장자리 번개·음표·낙서. 가운데(라벨·릴·테이프)는 비워 둠.
    전면 좌/우 프레임, 상단(버튼 옆), 오른쪽 측면(GOOD VIBES, 번개, 하트, 체커, 별), 왼쪽 측면(꽃, 체리, 별, 음표),
    후면(무지개, 꽃, PLAY IT LOUD, 체커, 스마일, 하트, 낙서 — 그릴·나사·명판 피함), 하단(체커+하트, 고무발·배터리 홈 피함).
  고양이·토끼·동물 발바닥·동물 귀 등 동물 캐릭터와 기존 캐릭터·브랜드는 넣지 않았습니다 (모든 그래픽은 코드로 새로 그린 도형).
  스티커는 클릭 판정에 포함되지 않아 카세트·버튼 클릭을 막지 않습니다.
  Christmas · Underwater 화면은 STEP 09 결과와 픽셀 단위로 같음을 확인했습니다 (최대 차이 2/255).

STEP 11 — Holographic Edition
  선택: Customize → PLAYER DESIGN → Holographic Edition (다섯 번째 카드). 같은 GLB · Geometry · UV · 피벗 · 계층, Three.js r170 그대로.
  재질 (기존 메시에 할당, MeshPhysicalMaterial 의 iridescence / transmission / dispersion 사용):
    MAT_Holographic_Crystal_Shell     Player_Body_1  투명 크리스탈(transmission 0.9, IOR 1.52, 옅은 라벤더 attenuation, clearcoat),
                                      박막 이리데슨스 — 두께가 제품 표면에 고정: 기존 베벨에서 강해짐(프리즘 띠), 후면 중앙에 제한된 동심원,
                                      측면에 미세 광학 라인. 분할 홈은 크롬 라인. 데스크톱에서만 약한 색 분산(모바일은 끔).
    MAT_Holographic_Prism_Frame       덮개 프레임 바 (투명 크리스탈 + 강한 박막)
    MAT_Holographic_Iridescent_Film   경첩 · 스피커 그릴 (실버 금속 위 박막)
    MAT_Holographic_Clear_Lid         투명 덮개 (거의 무색, 아주 약한 박막 — 카세트가 보이는 창에는 인쇄 없음)
    MAT_Holographic_Silver_Buttons    PLAY · STOP 미러 크롬, 나머지 새틴 실버 + 얇은 코팅. 기호는 차콜 라벤더 #3A3550
    MAT_Holographic_Volume_Knob       폴리시 크롬, 노브 축 기준 CD 같은 동심원 박막. 표시선 라벤더
    MAT_Holographic_Chrome            나사 · 잭 · 메커니즘 플레이트(크롬), 가이드 레일(새틴 — 덮개 뒤에서 튀지 않게)
    MAT_Holographic_Crystal_Silver    카세트 뒤 내부 벽 (밝은 실버)
    MAT_Holographic_Surface_Graphics  RE:TAPE 인쇄를 실버 + 펄 그라데이션 워드마크, 박막 포일 / 'HOLOGRAPHIC EDITION' 한 문구만
    MAT_Holographic_Optical_Pattern   후면 링 · 측면 라인 · 하단 링 인쇄 (포일)
  색 변화: 시간 항이나 발광이 없습니다. 색은 시선 방향 · 표면 노멀 · 박막 두께 · 기존 환경 맵으로만 생겨, 제품을 돌릴 때만 바뀌고 멈추면 그대로입니다.
  그래픽: 얇은 프리즘 삼각형, 별빛, 동심원, 미세 라인 — 후면·측면·상단·전면 프레임·하단에 소량. 기포 · 물결 · 해파리 · 스티커 없음.
  Minimal Retro · Christmas · Underwater · Kitsch Pop 화면은 STEP 10 결과와 픽셀 단위로 같음을 확인했습니다 (최대 차이 3/255).

STEP 12 — PLAYERS (Player Selection & Edition Switching)
  메뉴: PLAYERS / MY TAPES / CUSTOMIZE.  PLAYERS = 플레이어 디자인, MY TAPES = 저장한 카세트, CUSTOMIZE = 카세트 디자인.
        Customize 안의 PLAYER DESIGN 항목은 PLAYERS 로 옮겨 선택 기능이 한 곳에만 있습니다.
  패널: PLAYER COLLECTION / Find Your Player. / One player. Five personalities.
        카드 5장(실제 3D 썸네일, EDITION 번호, 이름, 설명, 컬러 스와치, SELECTED 체크 / IN USE 표시). 넓으면 2열, 좁으면 1열 목록.
  미리보기: 카드를 누르면 실제 플레이어에 바로 적용(저장 안 함). 패널이 열린 채로 제품을 돌려 앞·뒤·옆을 볼 수 있습니다.
            빠르게 여러 번 눌러도 마지막 선택만 적용됩니다. 같은 카드를 다시 누르면 아무 일도 하지 않습니다.
  확정 / 취소: USE THIS PLAYER = 저장 후 닫기.  X · ESC · PLAYERS 다시 누르기 = 패널을 열기 전 디자인으로 되돌림.
               미리보기 중에 MY TAPES · CUSTOMIZE · 카세트 클릭(Music) · EJECT 로 이동하면 사용할지 버릴지 묻습니다.
  재생: 패널을 연다고 카세트를 빼거나 음악을 멈추지 않습니다. 데스크톱에서는 공식 YouTube 플레이어가 패널 안으로 옮겨 계속 재생,
        휴대폰 하단 시트에서는 영상을 보여 줄 자리가 없어 음악을 일시정지하고 안내합니다(숨겨진 재생 없음).
  썸네일: 같은 렌더러로 별도 Scene · 카메라에 렌더(카세트 없음, 덮개 닫힘, 같은 각도 · 크기 · 배경).
          에디션 디자인 데이터의 해시로 localStorage(retape.playerThumbs.v1)에 캐시 — 디자인이 바뀔 때만 다시 만듭니다.
  저장: 기존 설정 키 retape.settings.v1 의 playerEdition (확정한 에디션만). 잘못된 값이면 Minimal Retro.
  패널 사이 이동(Music · MY TAPES · PLAYERS)에서 제품은 왼쪽에 머물고 중앙으로 되돌아갔다 오지 않습니다.
  sceneSettings { playerEdition, cassetteDesign, environmentTheme:'default', floatingObjectsEnabled:false } — 배경 단계용 구조만 준비.
  다섯 에디션 화면은 STEP 11 결과와 픽셀 단위로 같습니다 (최대 차이 3/255).

STEP 13 — Player Design Refinement (Kitsch Pop · Holographic · Underwater)
  Minimal Retro · Christmas 는 변경 없음 (화면 · 썸네일 모두 STEP 12 와 픽셀 동일).
  모든 에디션 재질은 Three.js 재질 프리셋(PLAYER_EDITIONS)에 있고 GLB 는 하나를 공유합니다. GLB · Geometry · 이름 · 피벗은 그대로.
  KITSCH POP
    주요 스티커 36장은 각각 독립 메시: 아트워크 알파에서 다이컷 실루엣을 읽어 실제 높이를 줌(모서리가 둥글게 내려가는 두께),
    아래에 작은 접촉 그림자 평면. 스티커 재질 4종: MAT_Kitsch_Sticker_Matte_Paper(거칠기 0.86 + 종이결 범프),
    _Glossy_Vinyl(클리어코트), _Puffy_Epoxy(0.6 mm 돔, 하트 · 별만), _Holographic(박막 이리데슨스 포일, 별 · 반짝임 · Y2K 글자).
    들린 모서리 3장(전면 체커 띠, 측면 GOOD VIBES, 후면 PLAY IT LOUD) — 흰 뒷면 포함. 작은 보조 스티커는 기존 시트 텍스처 유지.
    카세트 라벨 · 릴 창, 버튼 기호 · 클릭 영역, 노브, 경첩, LCD 는 가리지 않음. 스티커는 클릭 판정에 포함되지 않음. 동물 캐릭터 없음.
  HOLOGRAPHIC
    박막 두께 170–700 nm(골드→마젠타→블루→시안→민트→핑크), 크리스탈 반사 강화(specularColor ×2.2), 시야각에 따른 박막 이동,
    강한 반사는 기존 베벨 · 덮개 프레임 · 덮개 유리 가장자리 · 릴 주변(메커니즘 플레이트, 스핀들, 헤드, 내부 벽 CD 링) · 크롬에 집중.
    덮개 중앙 창은 맑게 유지. 발광 · 시간 순환 없음.
  UNDERWATER
    본체 물결 재질 · 블루 · 투명도는 그대로. 젤리 버튼(아쿠아 · 민트 · 클리어 블루 · 라벤더), 민트 버블 노브,
    진주빛 포인트(경첩 · 잭 · 노브 표시선), 실버 나사, 쉘 안에 갇힌 작은 기포(굴절되어 보임), 작은 물결 라인 2개.
  공통 수정: 투명 본체가 전면 RE:TAPE 인쇄를 굴절시켜 이중으로 보이던 잔상 제거(투명 본체 에디션의 인쇄를 투명 패스로).
  review/ 폴더: 수정 전/후 검수 이미지 3장.

STEP 14 — White Christmas Environment
  Christmas Edition 이 플레이어에 표시되면(PLAYERS 미리보기 포함) White Christmas 환경이 켜지고, 다른 에디션 · 미리보기 취소 시 원래 스튜디오로 돌아갑니다.
  구조: scene → Christmas_Environment_Root (Product_Position_Group 밖). 드래그는 Product_Root 만 회전, 카메라 고정.
  ENVIRONMENTS 프리셋(default / christmas), ENV_FOR_EDITION 매핑, RETAPE.sceneSettings.environmentTheme.
  배경: 화면 셰이더 한 장 — 밝은 아이보리 중심, 가장자리로 은은한 샴페인 베이지, 부드러운 빛 두 곳, 오른쪽 위 아주 약한 쿨 화이트. 바닥·벽·수평선 없음.
  조명: 기존 키·필·림 조명 3개의 색/세기만 보간(웜 화이트 키, 아이보리 필, 샴페인 골드 림). 반사용 환경맵은 크리스마스 전용(아이스 블루 액센트 패널 포함, 같은 크기라 셰이더 재컴파일 없음).
        기본 환경으로 돌아가면 STEP 13 과 픽셀 단위로 같은 화면으로 정확히 복원.
  장식(모두 Three.js 에서 직접 제작, 클릭 판정 없음):
    crystal_snowflake ×4  육각 대칭, 가운데 능선이 있는 면처리 결정 가지(다이아몬드 단면) + 육각 허브, 투과 크리스탈(IOR 1.75), 면마다 다른 밝기·아이스 틴트
    golden_ribbon ×3      꼬임이 흐르는 실크 리본(정점 갱신), 이방성 새틴 광택 + 직조 범프, 앞/뒷면 명암 차이, 가장자리 셀비지
    glass_ornament ×3     얇은 투명 유리 + 플루트 골드 캡 · 고리(안에 골드 눈송이) / 프로스티드 아이보리 / 샴페인 새틴
    입자: 골드빛 입자(상승) · 눈(느린 하강) · 보케(원/중/근 3층, 근경은 화면 가장자리만) · 짧은 반짝임(서로 다른 타이밍)
  배치: 화면 영역 기준(로고/메뉴 아래), 오른쪽 패널이 열리면 왼쪽 열로, 재생 중에는 영상 도크를 피해서 재배치. 제품 앞에 떠 있는 장식은 제품 바운딩 구 밖으로 밀어냄.
  Customize 중에는 3D 장식이 비켜서고 입자는 옅어짐(종료 시 복원). 모션 감소 설정: 움직임 ×0.3, 반짝임 끔.
  비활성 시 렌더링 · 업데이트 중단(기본 환경에서 정지 화면은 다시 그리지 않음). 모바일은 입자 · 보케 · 리본 분할 수 축소, 색 분산 끔.
  썸네일(플레이어 · 카세트)은 환경과 무관하게 스튜디오 조명으로 생성.

STEP 15 — Underwater World Environment
  Underwater Edition 이 플레이어에 표시되면(PLAYERS 미리보기 포함) 수중 환경이 켜집니다. STEP 14 환경 시스템을 그대로 확장:
  ENVIRONMENTS.underwater 프리셋, 루트 Underwater_Environment_Root(씬 직속), 다른 환경으로 바꾸면 현재 환경이 먼저 사라진 뒤 새 환경이 나타남.
  배경 · 수면 · 햇빛 기둥 · 커스틱: 화면 셰이더 한 장(환경 공간 기준, 제품과 함께 돌지 않음). 위는 밝은 아쿠아, 가운데 맑은 블루, 아래로 갈수록 오션 블루.
        수면 빛무늬(아래에서 올려다본 물결), 흔들리는 부드러운 빛 기둥, 중간 깊이의 은은한 커스틱 — 바닥 · 수조 · 수평선 없음.
  조명: 기존 3개 조명의 색/세기만 보간(웜 화이트 햇빛, 아쿠아 필, 시안 림) + 수중 반사 환경맵. 플레이어 재질 · 물결 셰이더는 그대로.
  물고기: Blender 5.3 에서 제작한 GLB 3종 (assets/environments/underwater/*.glb, 각 약 400 KB, 원본 .blend 와 생성 스크립트는 source/fish/)
    - 단면 로프트로 만든 유기적인 몸통, 입 · 아가미 주름, 박힌 입체 눈, 얇은 등 · 가슴 · 뒷 · 꼬리지느러미(반투명, 지느러미 결)
    - 비늘 노멀맵 + 파스텔 그라데이션 텍스처, 웹에서 진주빛 박막(iridescence) 추가
    - 척추 8본 + 가슴지느러미 2본 리깅, 'Swim' 애니메이션(머리 → 꼬리로 커지는 굴곡 파동, 가슴지느러미 파닥임)
    - 웹: SkeletonUtils 로 개별 복제 + AnimationMixer, 곡선 경로 유영(머리가 진행 방향), 물고기끼리 거리 보정, 제품 보호 영역 밖으로 밀어냄
    배치: Pearl Aqua 2, Pastel Rainbow 2, Golden Mint 1 (모바일 3마리). 먼 물고기는 약간 더 푸른 색.
  기포: 가까운 기포는 실제 투과 구체(밝은 가장자리 · 하이라이트), 먼 기포는 입자. 부유 입자는 아주 옅게.
  Customize 중 물고기 · 기포는 비켜서고, 비활성 시 업데이트 · 렌더링 중단. 모션 감소: 모든 움직임 ×0.3.
  물고기 로딩 중에 다른 에디션으로 바꿔도 물고기는 다른 환경에 나타나지 않음. 로딩 실패 시 물고기 없이 진행(콘솔 경고).

STEP 16 — Kitsch Pop · Sticker Universe Environment
  Kitsch Pop 이 플레이어에 표시되면(PLAYERS 미리보기 포함) Sticker Universe 가 켜집니다. STEP 14~15 환경 시스템을 그대로 확장:
  ENVIRONMENTS['kitsch-pop'] 프리셋, 루트 Kitsch_Environment_Root(씬 직속: 제품과 함께 돌지 않음, 카메라 고정).
  배경: 에어브러시 캔디 그라데이션(중앙은 밝은 라벤더 · 크림, 외곽 고채도) + 하프톤 도트 + 작은 체커 패치(흑백 · 핑크 · 퍼플)
        + 손그림 곡선 · 번개 · 별 실루엣. 정적 그래픽이라 화면 크기 텍스처로 한 번만 굽고(크기 변경 시 다시), 매 프레임은 한 번 조회.
        원근 바닥 · 벽 · 받침대 · 수평선 없음. 로고 · 메뉴 · 안내 문구 · 플레이어 태그 아래쪽은 차분하게.
  조명: 뉴트럴 화이트 키 · 연한 핑크 필 · 캔디 시안 림(기존 3개 조명 색/세기만 보간) + 작은 캔디 컬러 카드가 있는 반사맵. 플레이어 재질 그대로.
  2D 스티커: 원본 SVG 아트 21종 → 흰색 다이컷 테두리(실루엣 추종) · 인쇄 질감 · 투명 배경 (assets/environments/kitsch-pop/stickers/*.webp,
        아틀라스 textures/sticker_atlas.webp + 노멀맵 + 마스크맵 R 홀로 · G 거칠기 · B 금속)
    마감: 비닐 유광 / 홀로그램 박(박막 간섭) / 에폭시 돔 / 무광 종이. 고양이 · 토끼 · 곰 · 동물 캐릭터 · 브랜드 없음.
    깊이 3층: Far(뒤, 작고 흐리고 대비 낮음) · Middle(제품 주변) · Near(앞, 가장자리, 큼). 데스크톱 20장, 모바일 12장.
    움직임: 천천히 상승(짧은 루프, 양 끝에서 부드럽게 작아졌다가 다시 나타남) · 좌우 흔들림 · 느린 Z 회전 · 제한된 X/Y 기울기(뒤집히지 않음).
  3D 장식: Blender 5.3 에서 제작한 GLB 6종 (models/*.glb, 원본 .blend 와 생성 스크립트는 source/kitsch-pop/)
    jelly_heart · candy_star · acrylic_flower(꽃잎 + 돔 중심) · glossy_balloon(매듭) · candy_ring · colorful_bead(관통 구멍)
    - 2D 형태를 부풀린 볼륨(둥근 테두리, 부드러운 돔) → 마칭 큐브 → Blender 에서 스무딩 · 데시메이트 · 스무스 셰이딩 · 정면 UV · 중심 피벗
    - 웹 재질: 투명 젤리(투과 · 감쇠 · 클리어코트), 캔디 아크릴, 홀로 코팅 별, 반투명 아크릴 꽃, 비닐 풍선(은은한 광택), 진주 비즈
    배치: 하트 2 · 별 2 · 꽃 2 · 풍선 1 + 비즈 8 · 링 3 (모바일 5 + 비즈 5 · 링 2). 종류별 독립 움직임(하트 미세 탄성, 별 회전, 꽃 자전, 풍선 흔들림).
  팝 반짝임: 짧은 네 갈래 반짝임(서로 다른 타이밍) + 작은 캔디 도트. 강한 플래시 · 블룸 · 음악 비트 반응 없음.
  보호: 제품 바운딩 구(화면 투영) 밖으로 밀어냄, 로고 · 메뉴 · 안내 문구 · 태그는 위/아래로 비켜감, 영상 도크와 NOW PLAYING 위에서는 사라짐.
        패널로 화면이 좁아지면 일부 작은 장식이 숨고 크기가 줄어듦. Customize 중에는 장식이 비켜섬. 아무것도 클릭 대상이 아님(raycast 없음).
  전환: 배경 → 조명 → 스티커가 하나씩 작은 팝으로 → 3D 장식 → 반짝임. 나갈 때는 역순. 마지막 선택이 항상 우선, 중복 생성 없음.
  모션 감소: 회전 · 상승 ×0.3, 탄성 끔, 반짝임 끔, 전환 단순화. 비활성 시 업데이트 · 렌더링 중단.
  클릭으로 장식 추가 · 장식 커스터마이징은 아직 없음(이후 단계). 종류 이름(sticker_star, jelly_heart …)은 그때를 위해 따로 관리.

STEP 17 — Holographic · Dark Prism Environment
  Holographic Edition 이 플레이어에 표시되면(PLAYERS 미리보기 포함) Dark Prism 이 켜집니다. 같은 환경 시스템 확장:
  ENVIRONMENTS.holographic 프리셋, 루트 Holographic_Environment_Root(씬 직속: 제품과 함께 돌지 않음, 카메라 고정).
  화면 배경과 반사 환경을 분리:
    - 보이는 배경: #050505 검정 + 제품 뒤의 아주 옅은 #181522 깊이감(+ 밴딩 방지 디더). 무지개 그라데이션 · 별 배경 · 바닥 없음.
    - 반사용 환경맵(scene.environment 전용, 화면에 노출 안 됨): 어두운 차콜 바이올렛 구 + 여러 방향의 흰 스트립/소프트박스
      + 작은 라벤더 · 핑크 · 시안 · 샴페인 · 민트 카드. 크롬이 검게, 크리스탈 외곽선이 사라지지 않게.
  조명: 뉴트럴 화이트 키 · 라벤더-핑크 홀로그램 액센트 · 쿨 시안-화이트 크리스탈 림(기존 3개 조명 보간). 플레이어 재질은 그대로.
  UI: 검정 배경에서만 로고 · 메뉴 · 안내 문구 · 태그 · NOW PLAYING 글자 색을 밝게(body.env-dark). 위치 · 크기 · 폰트 그대로, 다른 에디션에서 원래 색 복원.
  3D 장식 (Blender 5.3 GLB, assets/environments/holographic/models/, 원본 .blend · 스크립트는 source/holographic/)
    cd_fragment_01~04  실제 CD 비율(Ø120mm, 구멍 Ø15mm, 두께 1.2mm)의 깨진 조각: 중앙 구멍 일부가 보이는 부채꼴, 삼각 파편,
                       가늘고 긴 곡선 파편, 허브 조각. 갈라진 절단면. UV = 디스크 좌표(홈 방향 · 데이터 영역 계산용).
    crystal_star       솟은 능선 면 + 거들 + 미세 베벨의 보석 컷 별 · chrome_star 매끈한 리퀴드 크롬 별
    triangular_prism · crystal_diamond(테이블 · 크라운 · 파빌리온) · crystal_shard(육각 쿼츠 포인트) · crystal_gem · crystal_fragment
  재질:
    CD: 실버 메탈 + 박막 간섭 + 클리어코트 + 회절 셰이더(동심원 홈 방향 · 광원 · 시선으로 계산하는 무지개, 고정 무지개 텍스처 없음).
        중앙 허브 · 바깥 테두리 · 절단면은 투명 폴리카보네이트 느낌.
    크리스탈: 투과 + 굴절률 1.5~2.1 + 색 분산(dispersion) + 은은한 박막 간섭, 플랫 면. 다이크로익 젬은 강한 박막 간섭.
    크롬 별 · 구체: 미러 크롬 + 은은한 홀로그램 코팅.
    리본(Three.js 절차적 필름 2개): 매 프레임 곡선 · 비틀림 · 노멀을 다시 계산하는 얇은 양면 필름, 이리데슨트 + 홀로그램 회절.
  2D: 가는 홀로그램 별 스프라이트(textures/holographic_star.webp) 소량, 천천히 숨쉬듯 밝기 변화(깜빡임 없음).
  광학 스파클: 장식의 큰 면이 광원/소프트박스를 카메라 쪽으로 반사하는 순간에만 짧게 나타남(회전 · 광원 방향 기반, 동시에 최대 6개).
  Bloom: 전역 후처리 패스를 추가하지 않음(기존 렌더링 그대로). 하이라이트 강조는 위 스파클로 제한적으로 표현.
  보호: 제품 바운딩 구 밖으로 밀어냄, 로고 · 메뉴 · 안내 문구 · 태그는 비켜가고, 영상 도크 · NOW PLAYING 위에서는 장식이 사라지고 리본은 가늘어짐.
        Customize 중 장식이 비켜섬, 클릭 대상 아님. 모바일: 장식 · 스파클 · 리본 분할 수 축소, 색 분산 끔.
  모션 감소: 회전 · 부유 · 리본 움직임 축소, 스파클 끔. 비활성 시 업데이트 · 렌더링 중단.
  클릭으로 장식 추가는 아직 없음(STEP 18). 종류 이름(cd_fragment, crystal_star …)은 그때를 위해 따로 관리.

STEP 18 — Underwater Environment Refinement · Underwater Garden
  Underwater 환경만 다시 만들었습니다(같은 레지스트리 항목 · 같은 루트 Underwater_Environment_Root · 같은 에디션 연결).
  플레이어 모델 · 물결 재질 · 다른 4개 환경은 그대로입니다. 수정 전 코드와 STEP 15 물고기 GLB는 source/underwater/step15_backup/ 에 보관.
  공간 레이어(앞 → 뒤): 가까운 수초 · 기포 · 주요 물고기 · 플레이어 · 연잎과 줄기 / 중간 수초 · 볼류메트릭 햇빛 기둥 · 먼 수초 실루엣 · 먼 물고기 · 물(화면 공간).
  물:
    - 위에서 올려다본 수면(원근 있는 물결 · 스넬의 창 밝기), 수면 위 태양, 굵기가 다른 배경 광선(내부 노이즈 · 깊이에 따라 약해짐), 중간 깊이 커스틱 베일.
      반 해상도 타깃에 그린 뒤 확대(부드러운 물이라 품질 차이 없이 비용 1/4).
    - 3D 햇빛 기둥 5개(모바일 3): 표면에서 태양 방향으로 내려오는 열린 원뿔, 가장자리는 시선 각도로 사라지고 아래로 갈수록 약해짐.
    - 모든 환경 재질 공통 수중 청크: 수면에서 투영된 커스틱(빛 받는 면만) · 얇은 잎을 통과하는 역광 · 거리별 흡수(바로 뒤 물 색으로 사라짐).
      플레이어 재질에는 적용하지 않음.
  식생 (Blender, assets/environments/underwater/plants/): lotus_leaf_01/02(방사형 잎맥 텍스처 + 노멀, 불규칙 가장자리, 두께),
    lotus_stem_01(긴 잎자루), aquatic_plant_01(리본 수초) · 02(넓은 잎 로제트) · 03(작은 잎 줄기 식물).
    흔들림은 버텍스 셰이더: 아래는 거의 고정, 끝으로 갈수록 크게, 식물마다 위치로 정한 다른 위상. 연잎은 줄기 끝을 따라 움직임.
    줄기는 항상 화면 아래 밖까지 이어짐(바닥 · 화분 없음).
  물고기 (Blender, assets/environments/underwater/fish/): fish_golden_orange · fish_blue_aqua · fish_distant(LOD).
    유선형 몸통, 작은 눈(흰자 없음), 아가미 덮개 · 입 주름, 옆줄, 등 · 뒷 · 배 · 가슴 · 갈라진 꼬리지느러미(지느러미 결, 반투명 가장자리),
    촘촘한 비늘 노멀맵, 무광에 가까운 피부. 리그: Head_Bone · Spine_01-03 · Tail_Bone · Tail_Fin_Bone · Dorsal_Fin_Bone · Pectoral_Fin_Left/Right,
    'Swim' 클립(머리 → 꼬리로 커지는 파동, 등지느러미 흔들림, 가슴지느러미 젓기). 배치 6마리(주황 2 · 파랑 2 · 먼 거리 2), 모바일 4.
  보호: 연잎 · 물고기 · 기포는 제품 화면 영역 밖, 로고 · 메뉴 · 안내 문구는 비켜감, 영상 도크와 NOW PLAYING 위의 수초 · 연잎 · 물고기는 사라짐.
        Customize 중 가까운 수초 · 연잎 · 물고기는 비켜섬. 클릭 대상 아님.
  모션 감소: 유영 · 흔들림 · 기포 · 수면 움직임 ×0.3. 비활성 시 업데이트 · 렌더링 중단.

STEP 19 — Blender Cycles × Three.js Hybrid Rendering (Underwater만)
  Minimal Retro · White Christmas · Kitsch Pop · Holographic: 변경 없음(같은 조건 캡처에서 STEP 18 코드와 동일, 플레이어 썸네일 동일).
  수정 전 index.html: source/underwater/step18_backup/index_step18.html
  레이어
    01 Cycles 사전 렌더 환경: 물 볼륨(Principled Volume + Volume Absorption) · 굴절 수면(IOR 1.33) · 커스틱 고보로 만든 햇빛 기둥과 커스틱 ·
       STEP 18 Blender 수초 · 연잎 · 물고기(먼 거리 포함). 플레이어는 들어 있지 않음.
    02 실시간(Three.js): 가까운 물고기 4(모바일 3), 가까운 수초 4(모바일 3), 기포, 미세 입자. 거리 흡수 색은 바로 뒤 Cycles 화면 색을 그대로 사용.
    03 플레이어: 항상 실시간. 반사는 제품 위치에서 렌더한 Cycles 등장방형 HDR(PMREM, 화면 배경과 별개).
  Blender 장면: source/underwater/cycles/uw_environment.blend (생성 스크립트 uw_scene.py, 인코딩 encode.sh)
    카메라 = 웹 카메라 위치 · 방향 · 세로 FOV 24°. 수면을 화면에 넣기 위해 렌즈 shift_y 0.35 사용
      → 원근(수직선 평행)은 같지만 영상 프레임은 웹 프레임보다 위쪽을 보여 줌. 배경에 제품과 닿는 요소(바닥 등)가 없어 어긋남이 드러나지 않음.
    태양: 왼쪽 위, 약간 뒤쪽(광선이 카메라 쪽으로 산란되어 기둥이 보이도록). 웹 Underwater 조명은 이에 맞춤:
      림 = Cycles 태양 방향(따뜻한 색), 키 = 위 · 앞쪽 수면 빛. 위치 · 강도는 Underwater에서만 적용, 나가면 원래 값 복원.
    렌더: Cycles CPU, AgX, 적응형 샘플링, OpenImageDenoise, 볼륨 바운스 1.
  실제 렌더 결과
    - 루프 영상: 960×540, 24 spp + 디노이즈, 8초 루프의 96프레임(초당 12프레임)을 Cycles로 렌더
      (프레임당 약 45초, 2코어 CPU · GPU 없음. 16비트 PNG 원본 프레임 96장은 용량 때문에 zip에서 제외 — uw_scene.py anim 으로 다시 렌더 가능).
      웹용 24fps는 ffmpeg 움직임 보간으로 중간 프레임을 만든 것 → 영상 프레임의 절반은 Cycles가 렌더한 것이 아님.
      1080p 영상은 만들지 않음(시간 예산). 마지막 → 첫 프레임이 이어지는 무이음 루프.
    - 정지 이미지: 1920×1080, 48 spp + 디노이즈, 프레임 0(포스터 · 경량 등급 · 폴백). still_f0000_1920.png
    - 반사 프로브: 1024×512 등장방형, 48 spp, Linear(Standard) HDR. 태양 반짝임 픽셀 58개는 40으로 제한.
  웹 파일 (assets/environments/underwater/)
    underwater_background_hq.webm (VP9 960×540, 0.77 MB) · underwater_background_mobile.webm (VP9 640×360, 0.25 MB) ·
    underwater_background_fallback.mp4 (H.264 960×540, 1.25 MB) · underwater_background_poster.webp (1920×1080) ·
    underwater_reflection.hdr · underwater_reflection_rgbe.png (같은 RGBE 데이터를 PNG에 담은 것, 호스팅 버전용). 모든 영상에 오디오 트랙 없음.
  재생
    muted · loop · playsinline, Underwater가 화면에 있을 때만 재생, 나가면 일시정지(탭이 숨겨질 때도). YouTube와 무관.
    등급: High = HQ WebM · Standard = 모바일 WebM · Lightweight = Cycles 정지 이미지. 기본은 자동
      (모션 감소 · 데이터 절약 · 메모리 4GB 미만 → 정지 이미지, 터치 기기/작은 화면 → 모바일). RETAPE.setUnderwaterQuality('high'|'standard'|'lightweight'|'auto').
    폴백: 정지 이미지를 먼저 보여 주고 영상 첫 프레임이 나오면 교차 전환 · 자동 재생 거부 → 정지 이미지 유지(사용자 입력 후 재생) ·
      WebM 실패 → MP4 · 영상 실패 → 정지 이미지 · Cycles 파일 전부 없음 → STEP 18 실시간 물. 검은 화면 없음.
  색: Blender에서 AgX가 이미 적용된 화면용 이미지이므로 웹에서 다시 톤매핑하지 않음(정지 이미지 · 영상 모두 sRGB → 선형 → 출력 sRGB로 원본과 일치 확인).
    영상 텍스처는 셰이더에서 sRGB 디코딩(브라우저마다 같게). 프로브 HDR은 선형 데이터 그대로 PMREM.
    프로브 반사는 어두운 물 영역의 녹색을 청록 쪽으로 보정(밝은 수면은 그대로)하고 강도 2.0 — 플레이어의 파란색 유지용 조정.
  굴절: 배경 영상은 장면 안 화면 쿼드(VideoTexture)라 Three.js transmission 패스가 실제로 영상을 굴절시킴(플레이어 투명 부품).
  Cycles 레이어가 있으면 실시간 물 셰이더 · 햇빛 기둥 · 연잎 · 중간/먼 수초 · 먼 물고기는 그리지 않음.
  PBR 베이크(플레이어): 하지 않음. 이유는 아래 보고 참고.

STEP 20 — REV.04 · Underwater "Sunlit Pond — Beneath the Golden Light" (Underwater만, STEP 18/19 Underwater를 대체)
  다른 네 에디션·플레이어 모델·UI 배치는 변경 없음. 수정 전 코드: source/underwater/step19_backup/index_step19.html
  STEP 19 배경 영상(WebM/MP4/포스터)과 VideoTexture 코드는 삭제, STEP 18 실시간 수초·연잎·햇빛 기둥·물 셰이더도 삭제.
  Layer 01 · Blender Cycles 정지 배경 (production/underwater/pond_scene.py → pond_environment.blend)
    - 장면: Ocean 모디파이어 실제 파형 수면(유리 IOR 1.333 + 미세 물결), 하늘(스넬의 창), 태양(#FFF4C3 계열, 왼쪽 위 앞쪽),
      최소 볼륨 산란(Principled Volume 밀도 0.04) + 흡수(Volume Absorption, 거리별 맑은 물 → 깊은 파랑),
      커스틱 시트(수면 위 그림자 전용 패턴 → 잎·줄기의 빛무늬와 부드러운 광선), 연잎/수련잎 34장(절차 모델: 불규칙 윤곽, 컵 곡률,
      물결 가장자리, 두께, 잎자루 연결부, 수련형 V자 홈), 방사형·그물형 잎맥 텍스처 3종(leaf_textures.py), Principled + Translucent 재질
      (그림자 광선은 잎맥이 막고 얇은 잎은 통과), 곡선 잎자루, 잎이 마주나는 줄기 수초 12개. 바닥·흙·수조·받침대 없음. 제품·물고기 없음.
    - 카메라: 수중에서 위로 30° 올려다보는 배경 전용 카메라(웹 Three.js 카메라는 그대로). 중앙은 열린 물.
    - 렌더(실제 Cycles CPU, 2코어, GPU 없음): 5040×2160 · 40 spp 적응형 · OIDN(albedo+normal, accurate) · AgX — 56분.
      세로 2160×3840 · 40 spp — 37분. 반사 프로브 1024×512 등장방형 · 64 spp — 3분. 시각은 render/times.txt.
      권장 128–512 spp 대신 40 spp를 쓴 이유: CPU 시간(4K 1장 ≈ 1시간). 적응형 + 디노이즈로 잎맥은 1:1 확대에서 유지됨(리뷰 시트).
    - 웹 이미지(모두 축소 또는 원본 크롭, 확대 없음): 16:9 4K = 마스터 중앙 3840×2160 크롭(WebP q88, PSNR 42.6 dB),
      2560×1440(작은 화면·저메모리), 21:9 = 5040×2160 전체를 4096×1755로 축소(WebGL 텍스처 한도), 세로 모바일 = 세로 렌더를 1440×2560으로 축소.
      화면 비율로 자동 선택, 위쪽 기준 cover(수면 유지). 실패 시 원인 콘솔 오류 + 단색 두 톤 그라데이션(대체 그림 없음).
    - 원본: render/*_8bit.png(무손실 8비트), 16비트 PNG 원본은 별도 zip.
  Layer 02 · 실시간
    - 물고기(Blender, production/underwater/fish/make_goldfish.py): fish_goldfish(A), fish_orange_ivory(B), fish_slender(C), fish_slender_lod.
      새 모델: 깊은 금붕어 몸통 + 가는 꼬리자루, 열린 입·입술, 콧구멍, 솟은 아가미뚜껑, 눈구멍 + 홍채·동공·각막, 34열 겹친 둥근 비늘(성장선,
      비늘별 색·거칠기 차이, 노멀맵, ORM), 주름진 지느러미 살(실제 형상) + 마디 무늬 + 반투명 막, 꼬리 2본 본·배지느러미 본, 32프레임 Swim.
    - 배치: 원경 4(모바일 2, 작고 느리며 물 색에 흡수), 중경 3(모바일 2, 제품 주변·뒤, 제품 관통 금지), 전경 1.
    - 전경 통과: 화면 밖에서 진입 → 카메라 쪽으로 접근 → 카메라와 플레이어 사이(카메라에서 0.33–0.39 m, 플레이어는 0.61 m) 통과 →
      반대쪽 화면 밖으로 퇴장 → 리셋. 경로 A/B/C + 좌우 반전·높이·깊이·속도 변주, 간격 18–35초(첫 회만 9–14초), 화면 통과 4–7초,
      동시 1마리, 크기는 통과 깊이 기준 화면 폭 26–34 %(원근만, 통과 중 스케일 변경 없음), 시작 전 경로 전체를 플레이어 바운딩 구와 대조.
      삽입·배출·커스터마이즈·드래그·화면 숨김 중에는 새 통과 보류(진행 중인 통과는 끝까지), 모션 감소 시 전경 통과 끔.
      물고기는 클릭 대상이 아님(버튼은 물고기 너머로 그대로 눌림). 에디션을 떠나면 즉시 숨기고 예약을 초기화.
    - 미세 기포(작은 테두리 하이라이트, 투명한 중심), 원거리 기포 점, 미세 부유 입자. 큰 비누방울형 기포 삭제.
    - 수면광: 정지 배경의 밝은 부분에만 아주 약한 커스틱·밝기 변화(배경을 움직이거나 확대하지 않음).
  Layer 03 · 플레이어: 모델·재질 그대로. Underwater 전용 중립 조명(흰 키, 중립 필, 태양 쪽 아쿠아 림), 반사 = Blender 프로브
    (플레이어 위치 + 흰 제품용 소프트박스 3장)를 채도 15 %로 보정한 PMREM, 강도 1.9. 화면에는 색 필터 없음.
  UI: 위치·크기·레이아웃 그대로, Underwater에서만 글자 주변 옅은 흰 halo와 보조 문구 색을 약간 진하게(가독성).

==================================================================
STEP 21 — Christmas Wonderland "A Little Winter Magic" (REV.01)
==================================================================
Scope: Christmas Edition only. Minimal Retro / Holographic / Kitsch /
Underwater (STEP 20) were left unchanged; screenshot diffs match.

Layers
  01  Blender Cycles still background (no video loop was made)
      assets/environments/christmas/
        christmas_background_4k.webp        3840x2160  16:9 desktop (centre crop of 5040x2160 master)
        christmas_background_2560.webp      2560x1440  lighter desktop
        christmas_background_ultrawide.webp 4096x1755  21:9 (downscaled from the 5040 master)
        christmas_background_mobile.webp    1440x2560  separate portrait camera render
        christmas_reflection.hdr            1024x512 equirect probe from the same scene (player reflections only)
        christmas_bulbs_uv.json             screen UVs of visible bulbs (wide / portrait), used for twinkles
  02  Real-time: 3 snowfall layers in real 3D depth (depth-tested against the
      player: background behind, middle around, foreground in front),
      warm dust, twinkles locked to rendered bulb positions per aspect ratio.
  03  Real-time player (unchanged GLB): warm-white key, golden fill,
      lavender rim, Blender probe at 35 % saturation, env intensity 2.3.
      All values restored when leaving Christmas.

Removed from STEP 14: big ribbons, crystal snowflakes, floating ornaments,
flat bokeh, procedural gradient background.

Render settings (production/christmas/scripts/xmas_scene.py, run_final.sh)
  Cycles CPU (2 cores, no GPU), 32 spp adaptive (threshold 0.015),
  OIDN albedo+normal, light tree, AgX, DOF f/5.6 @ 8 m, volume 0.022.
  Times in production/christmas/logs/times.txt (about 1 h 55 m total).

Honest notes / limits
  - Samples are 32, not the 128-512 the spec suggests: CPU-only workspace.
  - The 5040x2160 frame was killed by out-of-memory on a single pass; it was
    rendered as two overlapping halves (border render) and cross-faded
    (stitch.py). Same for the portrait frame.
  - Residual denoiser mottling in flat sky/snow was cleaned with an
    edge-preserving bilateral filter in low-detail areas only (make_web.py).
    No AI or stock imagery was used; every pixel comes from the Cycles render.
  - Blender MCP (desktop) timed out; the scene was built and rendered with
    local bpy 5.3 instead. The .blend is included.
  - No video background was produced.
  - Hosted artifact: .hdr upload is refused, so the probe ships as an RGBE
    PNG (christmas_reflection_rgbe.png) decoded in the page; local build
    uses the .hdr directly.

Reduced motion: snow density x0.45 and slower, glints off, twinkle alpha 0.4.
Backup of the STEP 20 page: source/christmas/step20_backup/index_step20.html
