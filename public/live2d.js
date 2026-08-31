/**
 * OpenList Live2D Widget
 * 通过 pixi-live2d-display 加载 Cubism 3/4 模型
 */
(function () {
  'use strict';

  var DEFAULT_CONFIG = {
    modelPath: '/live2d/yachiyo/yachiyo.model3.json',
    width: 480,
    height: 630,
    scale: 0.27,
    mobileScale: 0.15,
    enableMobile: true,
    draggable: true,
    collapsible: true,
    collapsed: false,
    zIndex: 9999,
    position: 'bottom-left'
  };

  var CONFIG = Object.assign({}, DEFAULT_CONFIG, window.OpenListLive2DConfig || {});

  if (!CONFIG.enableMobile && window.innerWidth < 768) {
    return;
  }

  var CDN = {
    pixi: 'https://cdn.jsdelivr.net/npm/pixi.js@6.5.10/dist/browser/pixi.min.js',
    cubismCore: 'https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js',
    cubism4: 'https://cdn.jsdelivr.net/npm/pixi-live2d-display@0.4.0/dist/cubism4.min.js'
  };

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = function () {
        reject(new Error('Failed to load script: ' + src));
      };
      document.head.appendChild(script);
    });
  }

  function createContainer() {
    var container = document.createElement('div');
    container.id = 'openlist-live2d-container';
    container.style.width = CONFIG.width + 'px';
    container.style.height = CONFIG.height + 'px';
    container.style.zIndex = CONFIG.zIndex;
    container.style.userSelect = 'none';

    if (CONFIG.position === 'bottom-right') {
      container.style.right = '0';
      container.style.bottom = '0';
      container.setAttribute('data-side', 'right');
    } else if (CONFIG.position === 'bottom-left') {
      container.style.left = '0';
      container.style.bottom = '0';
      container.setAttribute('data-side', 'left');
    } else if (CONFIG.position === 'top-right') {
      container.style.right = '0';
      container.style.top = '0';
      container.setAttribute('data-side', 'right');
    } else if (CONFIG.position === 'top-left') {
      container.style.left = '0';
      container.style.top = '0';
      container.setAttribute('data-side', 'left');
    } else {
      container.style.right = '0';
      container.style.bottom = '0';
      container.setAttribute('data-side', 'right');
    }

    document.body.appendChild(container);

    // 加载提示
    var loading = document.createElement('div');
    loading.id = 'openlist-live2d-loading';
    loading.textContent = 'Live2D 加载中...';
    container.appendChild(loading);

    var toggleChangeCallback = null;
    var savedPosition = null;

    container.setToggleChangeCallback = function (fn) {
      toggleChangeCallback = fn;
    };

    container.hideLoading = function () {
      if (loading && loading.parentNode) {
        loading.parentNode.removeChild(loading);
      }
    };

    container.showLoadingError = function () {
      loading.textContent = 'Live2D 加载失败';
    };

    if (CONFIG.collapsible) {
      var toggle = document.createElement('button');
      toggle.id = 'openlist-live2d-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-label', 'Toggle Live2D');
      toggle.textContent = CONFIG.collapsed ? '+' : '−';
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        var collapsed = container.classList.toggle('collapsed');
        toggle.textContent = collapsed ? '+' : '−';

        if (collapsed) {
          // 记住展开时的位置，收起时贴到屏幕侧边
          savedPosition = {
            left: container.style.left,
            top: container.style.top,
            right: container.style.right,
            bottom: container.style.bottom
          };

          var side = container.getAttribute('data-side') || 'right';
          if (side === 'left') {
            container.style.left = '0';
            container.style.right = 'auto';
          } else {
            container.style.right = '0';
            container.style.left = 'auto';
          }
        } else {
          // 展开时恢复之前的位置
          if (savedPosition) {
            container.style.left = savedPosition.left;
            container.style.top = savedPosition.top;
            container.style.right = savedPosition.right;
            container.style.bottom = savedPosition.bottom;
          }
          container.style.transform = '';
        }

        if (toggleChangeCallback) {
          toggleChangeCallback();
        }
      });
      container.appendChild(toggle);

      if (CONFIG.collapsed) {
        container.classList.add('collapsed');
      }
    }

    return container;
  }

  function enableDrag(container, canvas) {
    if (!CONFIG.draggable) {
      return;
    }

    var startX = 0;
    var startY = 0;
    var startLeft = 0;
    var startTop = 0;
    var dragging = false;

    function getPosition() {
      var left = container.style.left;
      var top = container.style.top;
      return {
        left: left ? parseFloat(left) : container.getBoundingClientRect().left,
        top: top ? parseFloat(top) : container.getBoundingClientRect().top
      };
    }

    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) {
        return;
      }

      dragging = true;
      var pos = getPosition();
      startX = e.clientX;
      startY = e.clientY;
      startLeft = pos.left;
      startTop = pos.top;

      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (err) {
        // ignore
      }

      canvas.style.cursor = 'grabbing';
      e.preventDefault();
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) {
        return;
      }

      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      var left = startLeft + dx;
      var top = startTop + dy;
      var minLeft = -container.offsetWidth + 80;
      var maxLeft = window.innerWidth - 80;
      var minTop = 0;
      var maxTop = window.innerHeight - 80;

      container.style.left = clamp(left, minLeft, maxLeft) + 'px';
      container.style.top = clamp(top, minTop, maxTop) + 'px';
      container.style.right = 'auto';
      container.style.bottom = 'auto';
      e.preventDefault();
    });

    function stopDrag() {
      dragging = false;
      canvas.style.cursor = 'grab';
    }

    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);
  }

  async function init() {
    var container = createContainer();

    try {
      if (!window.PIXI) {
        await loadScript(CDN.pixi);
      }

      if (!window.Live2DCubismCore) {
        await loadScript(CDN.cubismCore);
      }

      if (!window.PIXI || !window.PIXI.live2d) {
        await loadScript(CDN.cubism4);
      }

      var app = new PIXI.Application({
        view: document.createElement('canvas'),
        autoStart: true,
        resizeTo: container,
        transparent: true,
        antialias: true,
        resolution: window.devicePixelRatio || 1
      });

      container.appendChild(app.view);
      enableDrag(container, app.view);

      var model = await PIXI.live2d.Live2DModel.from(CONFIG.modelPath, {
        autoInteract: true
      });

      model.anchor.set(0.5, 1);
      app.stage.addChild(model);

      function layout() {
        var isMobile = window.innerWidth < 768;
        var maxScale = isMobile ? CONFIG.mobileScale : CONFIG.scale;
        var maxW = CONFIG.width;
        var maxH = CONFIG.height;
        var padding = isMobile ? 4 : 8;
        var bounds = model.getLocalBounds();
        var fitScale = Math.min(
          maxScale,
          (maxW - padding * 2) / bounds.width,
          (maxH - padding * 2) / bounds.height
        );
        model.scale.set(fitScale);
        var w = Math.min(maxW, Math.ceil(model.width + padding * 2));
        var h = Math.min(maxH, Math.ceil(model.height + padding * 2));
        container.style.width = w + 'px';
        container.style.height = h + 'px';
        app.renderer.resize(w, h);
        model.position.set(w / 2, h);
      }

      container.setToggleChangeCallback(function () {
        // 收起/展开时不需要重建渲染器，只重新布局模型
        layout();
      });

      window.addEventListener('resize', layout);
      layout();
      container.hideLoading();
    } catch (err) {
      console.error('[OpenList Live2D] init failed:', err);
      if (container.showLoadingError) {
        container.showLoadingError();
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
