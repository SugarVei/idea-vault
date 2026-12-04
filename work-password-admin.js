const labels = {
  zh: {
    set: '设置访问密码', manage: '管理访问密码', change: '更换密码', remove: '移除密码',
    field: '新访问密码（4–128 个字符）', cancel: '取消', busy: '正在保存…',
    scope: '密码用于访客从作品集打开这件作品。其他网站上的公开链接仍可直接访问。',
    confirm: '移除密码后，访客可以直接从作品集打开这件作品。确定移除吗？',
    invalid: '请输入 4–128 个字符。', error: '未能保存访问设置，请稍后再试。',
    saved: '已保存访问密码', removed: '已移除访问密码'
  },
  en: {
    set: 'Set access password', manage: 'Manage access password', change: 'Change password', remove: 'Remove password',
    field: 'New access password (4–128 characters)', cancel: 'Cancel', busy: 'Saving…',
    scope: 'Visitors need this password to open the work from the portfolio. Public links on other websites remain accessible.',
    confirm: 'Remove the password and let visitors open this work from the portfolio?',
    invalid: 'Enter 4–128 characters.', error: 'Couldn’t save these settings. Please try again.',
    saved: 'Access password saved', removed: 'Access password removed'
  },
  ja: {
    set: '閲覧パスワードを設定', manage: '閲覧パスワードを管理', change: 'パスワードを変更', remove: 'パスワードを解除',
    field: '新しい閲覧パスワード（4〜128文字）', cancel: 'キャンセル', busy: '保存中…',
    scope: '作品集からこの作品を開くときにパスワードが必要です。他のサイトの公開リンクは引き続き利用できます。',
    confirm: 'パスワードを解除し、作品集から誰でもこの作品を開けるようにしますか？',
    invalid: '4〜128文字で入力してください。', error: '設定を保存できませんでした。もう一度お試しください。',
    saved: '閲覧パスワードを保存しました', removed: '閲覧パスワードを解除しました'
  },
  ko: {
    set: '열람 비밀번호 설정', manage: '열람 비밀번호 관리', change: '비밀번호 변경', remove: '비밀번호 해제',
    field: '새 열람 비밀번호 (4~128자)', cancel: '취소', busy: '저장 중…',
    scope: '방문자가 포트폴리오에서 이 작품을 열 때 비밀번호가 필요합니다. 다른 웹사이트의 공개 링크는 계속 사용할 수 있습니다.',
    confirm: '비밀번호를 해제하고 누구나 포트폴리오에서 이 작품을 열 수 있도록 할까요?',
    invalid: '4~128자로 입력하세요.', error: '설정을 저장하지 못했습니다. 다시 시도해 주세요.',
    saved: '열람 비밀번호를 저장했습니다', removed: '열람 비밀번호를 해제했습니다'
  },
  es: {
    set: 'Crear contraseña de acceso', manage: 'Gestionar contraseña', change: 'Cambiar contraseña', remove: 'Quitar contraseña',
    field: 'Nueva contraseña de acceso (4–128 caracteres)', cancel: 'Cancelar', busy: 'Guardando…',
    scope: 'Se pedirá la contraseña al abrir esta obra desde el portafolio. Los enlaces públicos en otros sitios web seguirán disponibles.',
    confirm: '¿Quitar la contraseña y permitir que cualquiera abra esta obra desde el portafolio?',
    invalid: 'Introduce entre 4 y 128 caracteres.', error: 'No se pudo guardar la configuración. Inténtalo de nuevo.',
    saved: 'Contraseña de acceso guardada', removed: 'Contraseña de acceso eliminada'
  }
};

export const workPasswordLabels = lang => labels[lang] || labels.en;

export function openWorkPasswordSettings({ sheet, title, lang, locked, save, onSaved }) {
  const s = workPasswordLabels(lang);
  const dialog = document.createElement('dialog');
  dialog.className = 'sheet glass form-sheet work-access-settings';
  dialog.setAttribute('aria-labelledby', 'work-access-title');
  dialog.innerHTML = `<form class="form" novalidate>
    <h2 id="work-access-title">${locked ? s.manage : s.set}</h2>
    <p class="hint" data-work-title></p>
    <p class="hint">${s.scope}</p>
    <section><label class="field"><span>${s.field}</span>
      <input type="password" autocomplete="new-password" spellcheck="false" autocapitalize="off" aria-describedby="work-access-error" autofocus>
    </label></section>
    <p class="form-msg bad" id="work-access-error" aria-live="polite"></p>
    <div class="form-foot">
      ${locked ? `<button type="button" class="btn danger" data-remove>${s.remove}</button>` : ''}
      <div class="right"><button type="button" class="btn ghost" data-cancel>${s.cancel}</button>
        <button type="submit" class="btn primary">${locked ? s.change : s.set}</button></div>
    </div>
  </form>`;
  dialog.querySelector('[data-work-title]').textContent = title;
  const form = dialog.querySelector('form');
  const input = form.querySelector('input');
  const error = form.querySelector('.form-msg');
  const submit = form.querySelector('[type="submit"]');
  const buttons = [...form.querySelectorAll('button')];
  let busy = false;
  const close = () => dialog.close();
  // Closing the work details (including on sign-out) also clears the editor.
  sheet.addEventListener('close', close);
  dialog.addEventListener('close', () => {
    input.value = '';
    sheet.removeEventListener('close', close);
    dialog.remove();
  }, { once: true });
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  form.querySelector('[data-cancel]').addEventListener('click', close);
  input.addEventListener('input', () => { error.textContent = ''; input.removeAttribute('aria-invalid'); });

  async function update(password) {
    if (busy) return;
    busy = true;
    error.textContent = '';
    input.readOnly = true;
    buttons.forEach(button => { button.disabled = true; });
    submit.textContent = s.busy;
    try {
      await save(password);
    } catch {
      if (!dialog.open) return;
      busy = false;
      input.readOnly = false;
      buttons.forEach(button => { button.disabled = false; });
      submit.textContent = locked ? s.change : s.set;
      error.textContent = s.error;
      return;
    }
    const message = password === null ? s.removed : s.saved;
    input.value = '';
    if (!dialog.open) return;
    close();
    await onSaved(message);
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const length = [...input.value].length;
    if (length < 4 || length > 128) {
      error.textContent = s.invalid;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    update(input.value);
  });
  form.querySelector('[data-remove]')?.addEventListener('click', () => {
    if (window.confirm(s.confirm)) update(null);
  });
  document.body.append(dialog);
  dialog.showModal();
}
