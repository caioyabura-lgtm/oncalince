/* =========================================================
   ONÇA LINCE — CONTROLADOR DO LOGO SVG
   Compatível com: "logo partes nominada.svg"

   Objetivo:
   - carregar o SVG inline
   - acessar partes nominadas pelo Corel
   - aplicar animações leves
   - alterar opacidade / transform / destaque
   - preparar a marca para usos futuros no site

   IMPORTANTE:
   IDs abaixo correspondem à exportação atual do Corel.
   ========================================================= */


const ONCA_LINCE_PARTS = {

  pernaTraseiraDireitaAnca:
    "perna_x0020_traseira_x0020_direita_x0020_e_x0020_anca",

  pernasDianteiras:
    "pernas_x0020_dianteiras",

  raboMeio:
    "meio_x0020_do_x0020_rabo",

  pernaTraseiraEsquerda:
    "perna_x0020_traseira_x0020_esquerda",

  ombro:
    "ombro",

  barbaBochechas:
    "barba_x0020_das_x0020_bocheichas",

  raboBase:
    "b8unda_x0020_do_x0020_rabo",

  canelaDianteiraEsquerda:
    "canela_x0020_dianteira_x0020_esquerda",

  raboPonta:
    "ponta_x0020_do_x0020_rabo",

  padraoPelos01:
    "padrao_x0020_de_x0020_pelos",

  padraoPelos02:
    "padrão_x0020_de_x0020_pelos",

  orelhaEsquerda:
    "orelha_esquerda",

  olhoExpressao:
    "olho_x0020_e_x0020_expressao_x0020_da_x0020_face",

  padraoPelos03:
    "padrao_x0020_de_x0020_pelos_57",

  listraRabo:
    "listra_x0020_do_x0020_rabo",

  pataDianteiraEsquerda:
    "pata_x0020_dianteira_x0020_esquerda",

  padraoPelos04:
    "padrao_x0020_de_x0020_pelos_58",

  pontaOrelhaDireita:
    "ponta_orelha_direita",

  buracoOrelha:
    "buraco_x0020_da_x0020_orelha",

  padraoPelos05:
    "padrao_x0020_de_x0020_pelos_59",

  nariz:
    "nariz",

  mandibula:
    "mandibula",

  brancoOlho:
    "branco_olho"
};


/* =========================================================
   CONFIGURAÇÃO
   ========================================================= */

const ONCA_LINCE_LOGO_CONFIG = {

  svgPath: "assets/marca/logo-partes-nominada.svg",

  animation: {
    enabled: true,
    tailDuration: 3200,
    earDuration: 2600,
    eyeDuration: 5200
  }

};


/* =========================================================
   CARREGAR SVG INLINE

   O SVG precisa ser carregado inline para que o JavaScript
   consiga acessar seus elementos internos.
   ========================================================= */

async function loadOncaLinceSVG(target, options = {}) {

  const container =
    typeof target === "string"
      ? document.querySelector(target)
      : target;

  if (!container) {
    console.error(
      "Onça Lince: container da marca não encontrado."
    );
    return null;
  }

  const path =
    options.svgPath ||
    ONCA_LINCE_LOGO_CONFIG.svgPath;

  try {

    const response = await fetch(path);

    if (!response.ok) {
      throw new Error(
        `Falha ao carregar SVG: ${response.status}`
      );
    }

    const svgText = await response.text();

    container.innerHTML = svgText;

    const svg = container.querySelector("svg");

    if (!svg) {
      throw new Error(
        "O arquivo carregado não contém um elemento SVG."
      );
    }

    svg.classList.add("onca-lince-logo-svg");

    svg.removeAttribute("width");
    svg.removeAttribute("height");

    svg.setAttribute(
      "role",
      "img"
    );

    svg.setAttribute(
      "aria-label",
      "Onça Lince"
    );

    prepareOncaLinceSVG(svg);

    container.dispatchEvent(
      new CustomEvent(
        "onca-lince-logo-ready",
        {
          detail: { svg }
        }
      )
    );

    return svg;

  } catch (error) {

    console.error(
      "Onça Lince: erro no carregamento da marca.",
      error
    );

    return null;
  }

}


/* =========================================================
   ACESSO ÀS PARTES
   ========================================================= */

function getOncaPart(svg, key) {

  const id = ONCA_LINCE_PARTS[key];

  if (!id) {

    console.warn(
      `Onça Lince: parte "${key}" não cadastrada.`
    );

    return null;
  }

  const element = svg.querySelector(
    `[id="${id}"]`
  );

  if (!element) {

    console.warn(
      `Onça Lince: elemento SVG não encontrado: ${id}`
    );

  }

  return element;
}


/* =========================================================
   PREPARAÇÃO
   ========================================================= */

function prepareOncaLinceSVG(svg) {

  svg.style.width = "100%";
  svg.style.height = "auto";
  svg.style.display = "block";

  /*
    Como muitos objetos vieram diretamente do Corel,
    definimos transform-box para melhorar o comportamento
    das animações individuais.
  */

  Object.keys(ONCA_LINCE_PARTS)
    .forEach(key => {

      const element =
        getOncaPart(svg, key);

      if (!element) return;

      element.style.transformBox =
        "fill-box";

      element.style.transformOrigin =
        "center";

    });

}


/* =========================================================
   ANIMAÇÃO DE ENTRADA
   ========================================================= */

function animateOncaEntrance(svg) {

  if (
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    return;
  }

  svg.animate(
    [
      {
        opacity: 0,
        transform: "translateY(5px)"
      },
      {
        opacity: 1,
        transform: "translateY(0)"
      }
    ],
    {
      duration: 900,
      easing:
        "cubic-bezier(.2,.8,.2,1)",
      fill: "both"
    }
  );

}


/* =========================================================
   RABO

   Movimento mínimo, quase respiratório.
   Não deformar a marca.
   ========================================================= */

function animateTail(svg) {

  if (
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    return;
  }

  const middle =
    getOncaPart(svg, "raboMeio");

  const tip =
    getOncaPart(svg, "raboPonta");

  const stripe =
    getOncaPart(svg, "listraRabo");

  if (middle) {

    middle.style.transformOrigin =
      "15% 50%";

    middle.animate(
      [
        {
          transform:
            "rotate(-0.7deg)"
        },
        {
          transform:
            "rotate(0.9deg)"
        },
        {
          transform:
            "rotate(-0.7deg)"
        }
      ],
      {
        duration:
          ONCA_LINCE_LOGO_CONFIG
            .animation
            .tailDuration,

        iterations: Infinity,

        easing: "ease-in-out"
      }
    );

  }


  [tip, stripe].forEach(
    (element, index) => {

      if (!element) return;

      element.style.transformOrigin =
        "10% 50%";

      element.animate(
        [
          {
            transform:
              "rotate(-1deg)"
          },
          {
            transform:
              "rotate(1.5deg)"
          },
          {
            transform:
              "rotate(-1deg)"
          }
        ],
        {
          duration:
            ONCA_LINCE_LOGO_CONFIG
              .animation
              .tailDuration
              + index * 260,

          iterations: Infinity,

          easing: "ease-in-out"
        }
      );

    }
  );

}


/* =========================================================
   ORELHAS
   ========================================================= */

function animateEars(svg) {

  if (
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    return;
  }

  const left =
    getOncaPart(
      svg,
      "orelhaEsquerda"
    );

  const rightTip =
    getOncaPart(
      svg,
      "pontaOrelhaDireita"
    );


  if (left) {

    left.style.transformOrigin =
      "50% 100%";

    left.animate(
      [
        {
          transform:
            "rotate(0deg)"
        },
        {
          transform:
            "rotate(-0.8deg)"
        },
        {
          transform:
            "rotate(0deg)"
        }
      ],
      {
        duration:
          ONCA_LINCE_LOGO_CONFIG
            .animation
            .earDuration,

        iterations: Infinity,

        easing: "ease-in-out"
      }
    );

  }


  if (rightTip) {

    rightTip.style.transformOrigin =
      "50% 100%";

    rightTip.animate(
      [
        {
          transform:
            "rotate(0deg)"
        },
        {
          transform:
            "rotate(0.9deg)"
        },
        {
          transform:
            "rotate(0deg)"
        }
      ],
      {
        duration:
          ONCA_LINCE_LOGO_CONFIG
            .animation
            .earDuration + 400,

        iterations: Infinity,

        easing: "ease-in-out"
      }
    );

  }

}


/* =========================================================
   OLHO

   Microvariação de intensidade.
   ========================================================= */

function animateEye(svg) {

  if (
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    return;
  }

  const eye =
    getOncaPart(
      svg,
      "olhoExpressao"
    );

  const white =
    getOncaPart(
      svg,
      "brancoOlho"
    );

  if (!eye) return;


  eye.animate(
    [
      {
        opacity: 1
      },
      {
        opacity: 0.87
      },
      {
        opacity: 1
      }
    ],
    {
      duration:
        ONCA_LINCE_LOGO_CONFIG
          .animation
          .eyeDuration,

      iterations: Infinity,

      easing: "ease-in-out"
    }
  );


  if (white) {

    white.animate(
      [
        {
          opacity: 0.96
        },
        {
          opacity: 1
        },
        {
          opacity: 0.96
        }
      ],
      {
        duration:
          ONCA_LINCE_LOGO_CONFIG
            .animation
            .eyeDuration + 600,

        iterations: Infinity,

        easing: "ease-in-out"
      }
    );

  }

}


/* =========================================================
   RESPIRAÇÃO DO CORPO

   Extremamente discreta.
   ========================================================= */

function animateBreathing(svg) {

  if (
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    return;
  }

  const shoulder =
    getOncaPart(svg, "ombro");

  const hip =
    getOncaPart(
      svg,
      "pernaTraseiraDireitaAnca"
    );


  [shoulder, hip].forEach(
    (element, index) => {

      if (!element) return;

      element.animate(
        [
          {
            transform:
              "scale(1)"
          },
          {
            transform:
              "scale(1.002)"
          },
          {
            transform:
              "scale(1)"
          }
        ],
        {
          duration:
            4400 + index * 300,

          iterations: Infinity,

          easing: "ease-in-out"
        }
      );

    }
  );

}


/* =========================================================
   HOVER
   ========================================================= */

function enableOncaHover(svg) {

  svg.style.cursor = "pointer";

  svg.addEventListener(
    "pointerenter",
    () => {

      svg.style.filter =
        "brightness(1.04)";

    }
  );


  svg.addEventListener(
    "pointerleave",
    () => {

      svg.style.filter = "";

    }
  );

}


/* =========================================================
   DESTAQUE DE UMA PARTE

   Útil no futuro para a página do manual da marca.
   ========================================================= */

function highlightOncaPart(
  svg,
  key,
  options = {}
) {

  const element =
    getOncaPart(svg, key);

  if (!element) return;


  const duration =
    options.duration || 700;


  element.animate(
    [
      {
        opacity: 1
      },
      {
        opacity: 0.35
      },
      {
        opacity: 1
      }
    ],
    {
      duration,
      easing: "ease-in-out"
    }
  );

}


/* =========================================================
   CONTROLAR OPACIDADE
   ========================================================= */

function setOncaPartOpacity(
  svg,
  key,
  opacity
) {

  const element =
    getOncaPart(svg, key);

  if (!element) return;

  element.style.opacity =
    String(opacity);

}


/* =========================================================
   MOSTRAR / OCULTAR
   ========================================================= */

function setOncaPartVisible(
  svg,
  key,
  visible
) {

  const element =
    getOncaPart(svg, key);

  if (!element) return;

  element.style.display =
    visible ? "" : "none";

}


/* =========================================================
   INSPEÇÃO

   Mostra no console os IDs existentes no SVG.
   ========================================================= */

function inspectOncaSVG(svg) {

  const elements = [
    ...svg.querySelectorAll("[id]")
  ];

  const data =
    elements.map(element => ({
      tag:
        element.tagName,

      id:
        element.id
    }));

  console.table(data);

  return data;

}


/* =========================================================
   TESTAR TODAS AS PARTES REGISTRADAS
   ========================================================= */

function validateOncaParts(svg) {

  const result = {};

  Object.entries(
    ONCA_LINCE_PARTS
  ).forEach(
    ([key, id]) => {

      const found =
        Boolean(
          svg.querySelector(
            `[id="${id}"]`
          )
        );

      result[key] = found;

    }
  );

  console.table(result);

  return result;

}


/* =========================================================
   INICIALIZAÇÃO COMPLETA
   ========================================================= */

function startOncaLinceLogo(svg) {

  animateOncaEntrance(svg);

  if (
    !ONCA_LINCE_LOGO_CONFIG
      .animation
      .enabled
  ) {
    return;
  }

  animateTail(svg);

  animateEars(svg);

  animateEye(svg);

  animateBreathing(svg);

  enableOncaHover(svg);

}


/* =========================================================
   API GLOBAL
   ========================================================= */

window.OncaLinceLogo = {

  parts:
    ONCA_LINCE_PARTS,

  config:
    ONCA_LINCE_LOGO_CONFIG,

  load:
    loadOncaLinceSVG,

  start:
    startOncaLinceLogo,

  get:
    getOncaPart,

  highlight:
    highlightOncaPart,

  opacity:
    setOncaPartOpacity,

  visible:
    setOncaPartVisible,

  inspect:
    inspectOncaSVG,

  validate:
    validateOncaParts,

  animations: {
    entrance:
      animateOncaEntrance,

    tail:
      animateTail,

    ears:
      animateEars,

    eye:
      animateEye,

    breathing:
      animateBreathing
  }

};