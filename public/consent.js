// Optional integrations must check their own purpose before loading or sending events,
// and handle atlas:consentchange to stop on withdrawal. Update the notice and
// version when adding a provider or changing the purposes. No provider loads here.
const AtlasConsent = (() => {
  const key = 'atlas-consent';
  const version = 1;
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.version === version && typeof saved.analytics === 'boolean' &&
          typeof saved.marketing === 'boolean' && Number.isFinite(Date.parse(saved.updatedAt))) {
        return Object.freeze(saved);
      }
    } catch {}
    return null;
  }
  let current = read();
  function publish(value) {
    current = value;
    window.dispatchEvent(new CustomEvent('atlas:consentchange', {detail: current}));
  }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) publish(read());
  });
  return Object.freeze({
    get preferences() { return current; },
    allows(purpose) {
      return (purpose === 'analytics' || purpose === 'marketing') && current?.[purpose] === true;
    },
    save(analytics, marketing) {
      const value = Object.freeze({version, analytics: analytics === true, marketing: marketing === true, updatedAt: new Date().toISOString()});
      try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
      publish(value);
    }
  });
})();
window.AtlasConsent = AtlasConsent;

const CookieNotice = {
  props: {covered: Boolean},
  setup(props, {expose}) {
    const {ref, computed, watch, onMounted, onUnmounted, nextTick} = Vue;
    const notice = ref(null), heading = ref(null);
    const decided = ref(!!AtlasConsent.preferences), settings = ref(false);
    const analytics = ref(false), marketing = ref(false);
    const visible = computed(() => !props.covered && (!decided.value || settings.value));
    let opener = null;
    function fillDraft() {
      analytics.value = AtlasConsent.allows('analytics');
      marketing.value = AtlasConsent.allows('marketing');
    }
    function sync() {
      decided.value = !!AtlasConsent.preferences;
      settings.value = false;
      fillDraft();
    }
    function configure(event) {
      opener = event?.currentTarget;
      fillDraft();
      settings.value = true;
      nextTick(() => heading.value?.focus({preventScroll:true}));
    }
    function restoreFocus() {
      const target = opener?.isConnected ? opener : null;
      opener = null;
      nextTick(() => (target || notice.value?.querySelector('.consent-settings'))?.focus({preventScroll:true}));
    }
    function save(measurement, advertising) {
      AtlasConsent.save(measurement, advertising);
      restoreFocus();
    }
    function back() {
      settings.value = false;
      restoreFocus();
    }
    expose({configure});
    onMounted(() => window.addEventListener('atlas:consentchange', sync));
    onUnmounted(() => window.removeEventListener('atlas:consentchange', sync));
    watch(notice, (el, previous, cleanup) => {
      if (!el) return;
      const root = document.documentElement;
      const measure = () => root.style.setProperty('--consent-height', Math.ceil(el.getBoundingClientRect().height) + 'px');
      const observer = new ResizeObserver(measure);
      root.classList.add('consent-visible');
      observer.observe(el);
      measure();
      cleanup(() => {
        observer.disconnect();
        root.classList.remove('consent-visible');
        root.style.removeProperty('--consent-height');
      });
    }, {flush:'post'});
    return {visible,notice,heading,decided,settings,analytics,marketing,configure,save,back};
  },
  template:`<section v-if="visible" ref="notice" class="consent-card" aria-labelledby="cookie-heading" @keydown.esc="settings && back()">
    <div class="consent-heading"><span class="consent-mark" aria-hidden="true"></span><h2 id="cookie-heading" ref="heading" tabindex="-1">{{settings?'Tus preferencias de cookies':'Tu privacidad en Atlas'}}</h2></div>
    <template v-if="!settings">
      <p>Guardamos tu carrito y tus favoritos en este dispositivo. Tú eliges si Atlas también puede medir visitas y clics o usar píxeles para medir campañas y personalizar anuncios.</p>
      <div class="consent-actions"><button class="consent-settings" @click="configure">Configurar</button><button class="consent-option" @click="save(false,false)">Solo necesarias</button><button class="consent-option accept" @click="save(true,true)">Aceptar todas</button></div>
    </template>
    <template v-else>
      <p>El carrito y las preferencias de la tienda funcionan siempre. Puedes cambiar los permisos opcionales cuando quieras.</p>
      <label class="consent-choice"><span><strong>Medición de uso</strong><small>Contar visitas, productos consultados y clics para mejorar la tienda.</small></span><input type="checkbox" v-model="analytics"></label>
      <label class="consent-choice"><span><strong>Publicidad</strong><small>Permitir que un píxel, como el de Meta, relacione visitas y acciones con campañas y personalice anuncios.</small></span><input type="checkbox" v-model="marketing"></label>
      <p class="consent-info">Actualmente la tienda funciona sin herramientas de medición ni publicidad. <a href="#/legal/cookies" @click="settings=false">Política de cookies</a> · <a href="#/legal/privacidad" @click="settings=false">Privacidad</a></p>
      <div class="consent-actions"><button class="consent-settings" @click="back">{{decided?'Cancelar':'Volver'}}</button><button class="consent-option" @click="save(false,false)">Solo necesarias</button><button class="consent-option accept" @click="save(analytics,marketing)">Guardar selección</button></div>
    </template>
  </section>`
};
