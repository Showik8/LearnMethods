"""End-to-end regression checks. Run with the with_server helper or --url file:///... ."""
import argparse, json, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

parser=argparse.ArgumentParser()
parser.add_argument('--url', default='http://127.0.0.1:4173')
args=parser.parse_args()
ROOT=Path(__file__).resolve().parents[1]

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True, channel='chrome')
    context=browser.new_context(viewport={'width':1440,'height':1000}, accept_downloads=True)
    page=context.new_page()
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(args.url)
    page.wait_for_load_state('networkidle')
    expect(page.get_by_role('heading',name='სათამაშო მოდელი',exact=True)).to_be_visible()
    assert page.evaluate('validSession(store.session)')
    assert page.evaluate('METHOD.phases.reduce((n,p)=>n+p.subs.length,0)')==43
    assert page.evaluate('METHOD.phases.reduce((n,p)=>n+p.micros.length,0)')==33
    # Existing hierarchy links render correctly, limits are enforced, and removing a parent clears its links.
    expect(page.locator('[data-link="attack-m2"]')).to_have_value('attack-s1')
    page.locator('[data-model="sub"][value="attack-s2"]').check()
    page.locator('[data-model="sub"][value="attack-s4"]').click()
    expect(page.locator('[data-model="sub"][value="attack-s4"]')).not_to_be_checked()
    page.locator('[data-model="sub"][value="attack-s1"]').uncheck()
    expect(page.locator('[data-link="attack-m2"]')).to_have_value('')
    page.locator('[data-link="attack-m2"]').select_option('attack-s2')
    page.locator('[data-link="attack-m3"]').select_option('attack-s2')
    expect(page.locator('.summary-title')).to_contain_text('განსაზღვრულია')
    page.reload()
    page.wait_for_load_state('networkidle')
    expect(page.locator('[data-link="attack-m2"]')).to_have_value('attack-s2')
    page.get_by_role('searchbox').fill('მიღება')
    expect(page.locator('#micro-options .micro-item')).to_have_count(1)
    page.get_by_role('searchbox').fill('')
    # Browsing a phase does not mutate the saved model; actual principle replacement confirms.
    page.locator('[data-action="phase"][data-id="loss"]').click()
    assert page.evaluate('currentModel().phase')=='attack'
    page.locator('[data-action="principle"][data-id="p3"]').click()
    page.get_by_role('button',name='გაუქმება',exact=True).click()
    assert page.evaluate('currentModel().phase')=='attack'
    page.locator('[data-action="principle"][data-id="p3"]').click()
    page.get_by_role('button',name='დადასტურება').click()
    expect(page.locator('input[data-model="micro"]')).to_have_count(2)
    assert page.evaluate('currentModel().subs.length')==0
    assert page.evaluate('currentModel().micros.length')==0
    print('PASS hierarchy, limits, links, phase changes, persistence')
    # Edit session and a drill through UI.
    page.get_by_role('link',name='სესიის დამგეგმავი',exact=True).click()
    expect(page.locator('.exercise-card')).to_have_count(5)
    page.get_by_label('მიზნობრივი დრო (წუთი)').fill('')
    page.get_by_label('მიზნობრივი დრო (წუთი)').press('Tab')
    expect(page.get_by_label('მიზნობრივი დრო (წუთი)')).to_have_value('90')
    page.get_by_label('სესიის დასახელება',exact=True).fill('სატესტო ვარჯიში')
    page.get_by_label('სესიის დასახელება',exact=True).press('Tab')
    expect(page.get_by_label('სესიის დასახელება',exact=True)).to_have_value('სატესტო ვარჯიში')
    page.locator('[data-action="edit-exercise"]').first.click()
    page.get_by_label('ხანგრძლივობა (წუთი)',exact=True).fill('18')
    page.get_by_role('textbox',name='რატომ? — პრობლემა, რომლის გადაჭრაც გვინდა',exact=True).fill('პრესინგის ხაზის გადალახვა')
    page.get_by_role('button',name='ცვლილებების შენახვა').click()
    expect(page.locator('.big-number')).to_contain_text('93')
    page.locator('[data-action="duplicate-exercise"]').first.click()
    expect(page.locator('.exercise-card')).to_have_count(6)
    page.locator('[data-action="move-down"]').first.click()
    page.locator('[data-action="delete-exercise"]').first.click()
    page.get_by_role('button',name='დადასტურება').click()
    expect(page.locator('.exercise-card')).to_have_count(5)
    # Add genuinely blank drill and test its board.
    page.get_by_role('button',name='სავარჯიშო',exact=True).click()
    page.get_by_role('button',name='ცარიელი სავარჯიშო',exact=False).click()
    page.get_by_label('სავარჯიშოს დასახელება',exact=True).fill('ტაქტიკის ტესტი')
    page.get_by_role('button',name='ცვლილებების შენახვა').click()
    expect(page.locator('.exercise-card')).to_have_count(6)
    page.locator('.exercise-card').last.get_by_role('button',name='ტაქტიკური დაფა').click()
    pitch=page.locator('#pitch')
    page.get_by_role('button',name='ჩვენი',exact=True).click()
    pitch.click(position={'x':200,'y':150})
    expect(pitch.locator('[data-piece]')).to_have_count(1)
    page.get_by_role('button',name='გადაადგილება',exact=True).click()
    piece=pitch.locator('[data-piece]').first
    piece.click()
    before=piece.get_attribute('transform')
    page.keyboard.press('ArrowRight')
    assert piece.get_attribute('transform')!=before
    page.get_by_role('button',name='მოძრაობა',exact=True).click()
    pitch.click(position={'x':240,'y':150})
    pitch.click(position={'x':340,'y':200})
    expect(pitch.locator('line')).to_have_count(1)
    page.get_by_role('button',name='უკან',exact=True).click()
    expect(pitch.locator('line')).to_have_count(0)
    # Drag a piece and verify undo restores exact prior coordinates.
    page.get_by_role('button',name='გადაადგილება',exact=True).click()
    piece=pitch.locator('[data-piece]').first
    old=piece.get_attribute('transform')
    box=piece.bounding_box()
    page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
    page.mouse.down()
    page.mouse.move(box['x']+100,box['y']+60,steps=5)
    page.mouse.up()
    assert pitch.locator('[data-piece]').first.get_attribute('transform')!=old
    page.get_by_role('button',name='უკან',exact=True).click()
    expect(pitch.locator('[data-piece]').first).to_have_attribute('transform',old)
    # Per-exercise board isolation and reload.
    selected=page.get_by_label('აქტიური სავარჯიშო').input_value()
    page.get_by_label('აქტიური სავარჯიშო').select_option(index=0)
    assert pitch.locator('[data-piece]').count()>1
    page.get_by_label('აქტიური სავარჯიშო').select_option(selected)
    expect(pitch.locator('[data-piece]')).to_have_count(1)
    with page.expect_download() as dl:
        page.get_by_role('button',name='ნახაზის ჩამოტვირთვა').click()
    assert '<svg xmlns=' in Path(dl.value.path()).read_text()
    print('PASS session edits, duplicate/reorder/delete, board creation/drag/keyboard/undo/isolation/export')
    # Review ratings and written reflection persist.
    page.get_by_role('link',name='სესიის შეფასება',exact=True).click()
    page.get_by_role('button',name='ორგანიზება: 4 ქულა',exact=True).click()
    page.get_by_label('აღჭურვილობა და მოედანი',exact=True).check()
    page.get_by_role('textbox',name='რა იყო დადებითი?',exact=True).fill('მოთამაშეებმა გახსნის ხაზები დაინახეს.')
    page.reload()
    page.wait_for_load_state('networkidle')
    expect(page.get_by_role('textbox',name='რა იყო დადებითი?',exact=True)).to_have_value('მოთამაშეებმა გახსნის ხაზები დაინახეს.')
    expect(page.get_by_label('აღჭურვილობა და მოედანი',exact=True)).to_be_checked()
    # Session presentation and original PDF pages are functional.
    page.get_by_role('button',name='პრეზენტაცია',exact=False).click()
    expect(page.get_by_role('dialog')).to_be_visible()
    page.keyboard.press('ArrowRight')
    expect(page.locator('.presentation-controls .controls-middle')).to_contain_text('2 / 8')
    page.keyboard.press('Escape')
    page.get_by_role('link',name='მეთოდოლოგია',exact=True).click()
    expect(page.locator('.lesson-card')).to_have_count(10)
    page.get_by_role('button',name='თემის გახსნა').first.click()
    expect(page.locator('.lesson-points li')).to_have_count(4)
    page.get_by_role('button',name='გვ. 2',exact=True).click()
    expect(page.locator('.source-stage img')).to_have_attribute('src','assets/slides/page-02.jpg')
    page.get_by_label('PDF-ის გვერდი').select_option('51')
    expect(page.get_by_role('button',name='შემდეგი',exact=True)).to_be_disabled()
    page.wait_for_function('document.querySelector(".source-stage img").naturalWidth>0')
    page.keyboard.press('Escape')
    # Roundtrip and malformed imports.
    with page.expect_download() as dl:
        page.get_by_role('button',name='ექსპორტი',exact=True).click()
    exported=json.loads(Path(dl.value.path()).read_text())
    assert exported['session']['title']=='სატესტო ვარჯიში'
    assert exported['session']['reflection']['positive'].startswith('მოთამაშეებმა')
    page.locator('#import-file').set_input_files({'name':'session.json','mimeType':'application/json','buffer':json.dumps(exported).encode()})
    expect(page.locator('.library-card')).to_have_count(2)
    page.locator('#import-file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{"bad":true}'})
    expect(page.get_by_role('status').last).to_contain_text('ფაილი ვერ შემოვიტანე')
    expect(page.locator('.library-card')).to_have_count(2)
    injected=json.loads(json.dumps(exported))
    injected['session']['exercises'][0]['id']='"><img src=x onerror=window.injected=1>'
    page.locator('#import-file').set_input_files({'name':'unsafe.json','mimeType':'application/json','buffer':json.dumps(injected).encode()})
    expect(page.locator('.library-card')).to_have_count(2)
    assert page.evaluate('window.injected') is None
    # Opening a saved copy archives current work automatically.
    page.locator('.library-card').last.get_by_role('button',name='გახსნა',exact=True).click()
    page.get_by_role('link',name='ჩემი სესიები',exact=True).click()
    expect(page.locator('.library-card')).to_have_count(3)
    page.get_by_role('button',name='ახალი სესია').click()
    page.get_by_role('button',name='დადასტურება').click()
    expect(page.locator('.exercise-card')).to_have_count(0)
    page.get_by_role('link',name='ჩემი სესიები',exact=True).click()
    expect(page.locator('.library-card')).to_have_count(4)
    print('PASS review, presentations, JSON roundtrip, invalid import rejection, archive/new-session preservation')
    # All views fit at mobile/tablet/desktop widths.
    for width in [390,768,1440]:
        page.set_viewport_size({'width':width,'height':900})
        for view in ['model','planner','board','method','review','library']:
            page.goto(args.url+'/#'+view if not args.url.startswith('file:') else args.url+'#'+view)
            page.wait_for_load_state('networkidle')
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),f'overflow {view} {width}'
    # Print renders complete session (without opening system print UI).
    page.evaluate('window.print=()=>{window.didPrint=true}')
    page.evaluate('printSession()')
    assert page.evaluate('window.didPrint')
    assert page.locator('#print-root').inner_text().find('სესიის შეფასება')>=0
    # All source slides exist.
    if not args.url.startswith('file:'):
        for i in range(1,53):
            assert page.request.get(args.url+f'/assets/slides/page-{i:02}.jpg').ok
    # Corrupt persisted state must never crash or overwrite the original data.
    page.evaluate("localStorage.setItem('metodi.workspace.v1','{}')")
    page.reload()
    page.wait_for_load_state('networkidle')
    expect(page.get_by_role('heading',name='ჩემი სესიები',exact=True)).to_be_visible()
    assert page.evaluate("localStorage.getItem('metodi.workspace.v1')")=='{}'
    expect(page.locator('.notice.amber').first).to_contain_text('შენახული მონაცემები ვერ ჩაიტვირთა')
    assert not errors,errors
    print('PASS responsive views, print, 52 slides, corrupt-storage recovery; no JS errors')
    browser.close()
