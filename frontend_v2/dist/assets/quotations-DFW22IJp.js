function Pe(o,e=2){const t=Math.pow(10,e);return Math.round((Number(o)||0)*t)/t}window.roundNumber=Pe;function ye(o){if(typeof o=="number")return isNaN(o)?0:o;if(!o)return 0;let e=String(o).trim().replace(/[$Bs€\s]/g,"");e.includes(",")&&e.includes(".")?e.indexOf(".")<e.indexOf(",")?e=e.replace(/\./g,"").replace(",","."):e=e.replace(/,/g,""):e.includes(",")&&(e=e.replace(",","."));const t=parseFloat(e);return isNaN(t)?0:t}window.parseLocalizedNumber=ye;window.parseDecimal=ye;window.API_BASE=window.location.origin+"/api/v1";function Xe(o,e,t){const i=document.getElementById(o);if(i){if(!Array.isArray(e)){i.innerHTML="";return}i.innerHTML=e.map(t).join("")}}function Je(o){return Array.isArray(o)?[...o].sort((e,t)=>{const i=String(e.code||"").split(".").map(l=>parseInt(l,10)||0),a=String(t.code||"").split(".").map(l=>parseInt(l,10)||0);for(let l=0;l<Math.max(i.length,a.length);l++){const n=i[l]!==void 0?i[l]:-1,r=a[l]!==void 0?a[l]:-1;if(n!==r)return n-r}return String(e.name||"").localeCompare(String(t.name||""))}):[]}window.currentUser||(()=>{try{return JSON.parse(localStorage.getItem("dalor_user")||sessionStorage.getItem("dalor_user")||"null")}catch{return null}})();window.authToken||localStorage.getItem("dalor_token")||sessionStorage.getItem("dalor_token");function De(o,e={}){var t=sessionStorage.getItem("dalor_token")||localStorage.getItem("dalor_token")||window.authToken||"",i=Object.assign({},e.headers||{});return t&&(i.Authorization="Bearer "+t),e.body&&!(e.body instanceof FormData)&&!i["Content-Type"]&&(i["Content-Type"]="application/json"),e.body instanceof FormData&&delete i["Content-Type"],window.fetch(o,Object.assign({},e,{headers:i}))}window.authFetch=De;function q({containerId:o,totalItems:e=0,currentPage:t=1,pageSize:i=10,onPageChange:a="",onPageSizeChange:l="",itemLabel:n="registro(s)",pageSizeOptions:r=[10,15,25,50,100],allowAll:d=!0}){const u=document.getElementById(o);if(!u)return{startIndex:0,endIndex:0,totalPages:1,currentPage:1};const f=i===1e3||i===9999?e||1:i||15,c=Math.max(1,Math.ceil(e/f));let m=Math.max(1,Math.min(t,c));const s=(m-1)*f,p=Math.min(s+f,e);if(e<=Math.min(...r)&&c<=1)return u.innerHTML=`
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 11.5px; color: #64748b; margin-top: 8px;">
                <span>Mostrando <b>${e}</b> ${n}</span>
                ${l?`
                <div style="display: flex; align-items: center; gap: 6px;">
                    <span>Mostrar:</span>
                    <select onchange="${l}(this.value)" style="padding: 2px 6px; font-size: 11px; border: 1px solid #cbd5e1; border-radius: 4px; background: white; font-weight: 700; cursor: pointer;">
                        ${r.map(g=>`<option value="${g}" ${i===g?"selected":""}>${g}</option>`).join("")}
                        ${d?`<option value="1000" ${i===1e3?"selected":""}>Todos</option>`:""}
                    </select>
                </div>`:""}
            </div>
        `,{startIndex:s,endIndex:p,totalPages:c,currentPage:m};let y="",w=Math.max(1,m-2),_=Math.min(c,m+2);w>1&&(y+=`<button type="button" onclick="${a}(1)" class="btn-secondary" style="padding: 4px 9px; font-size: 11px; border-radius: 5px;">1</button>`,w>2&&(y+='<span style="padding: 0 4px; color: #94a3b8;">...</span>'));for(let g=w;g<=_;g++)g===m?y+=`<button type="button" class="btn-primary" style="padding: 4px 10px; font-size: 11px; font-weight: 800; border-radius: 5px; background: var(--dalor-navy, #0f172a); color: white;">${g}</button>`:y+=`<button type="button" onclick="${a}(${g})" class="btn-secondary" style="padding: 4px 9px; font-size: 11px; border-radius: 5px;">${g}</button>`;return _<c&&(_<c-1&&(y+='<span style="padding: 0 4px; color: #94a3b8;">...</span>'),y+=`<button type="button" onclick="${a}(${c})" class="btn-secondary" style="padding: 4px 9px; font-size: 11px; border-radius: 5px;">${c}</button>`),u.innerHTML=`
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 12px; color: #475569; flex-wrap: wrap; gap: 10px; box-shadow: 0 1px 2px rgba(0,0,0,0.04); margin-top: 8px;">
            <div style="font-weight: 600;">
                Mostrando <b style="color: var(--dalor-navy, #0f172a);">${e===0?0:s+1} - ${p}</b> de <b style="color: var(--dalor-navy, #0f172a);">${e}</b> ${n}
            </div>

            <div style="display: flex; align-items: center; gap: 5px;">
                <button type="button" onclick="${a}(1)" class="btn-secondary" style="padding: 4px 8px; font-size: 11px; border-radius: 5px;" ${m===1?'disabled style="opacity:0.4; cursor:not-allowed;"':""} title="Primera página">
                    <i class="fa-solid fa-angles-left"></i>
                </button>
                <button type="button" onclick="${a}(${m-1})" class="btn-secondary" style="padding: 4px 9px; font-size: 11px; border-radius: 5px;" ${m===1?'disabled style="opacity:0.4; cursor:not-allowed;"':""} title="Página anterior">
                    <i class="fa-solid fa-chevron-left"></i> Anterior
                </button>

                <div style="display: flex; align-items: center; gap: 4px;">
                    ${y}
                </div>

                <button type="button" onclick="${a}(${m+1})" class="btn-secondary" style="padding: 4px 9px; font-size: 11px; border-radius: 5px;" ${m===c?'disabled style="opacity:0.4; cursor:not-allowed;"':""} title="Página siguiente">
                    Siguiente <i class="fa-solid fa-chevron-right"></i>
                </button>
                <button type="button" onclick="${a}(${c})" class="btn-secondary" style="padding: 4px 8px; font-size: 11px; border-radius: 5px;" ${m===c?'disabled style="opacity:0.4; cursor:not-allowed;"':""} title="Última página">
                    <i class="fa-solid fa-angles-right"></i>
                </button>
            </div>

            ${l?`
            <div style="display: flex; align-items: center; gap: 6px;">
                <span style="font-size: 11.5px; color: #64748b;">Por página:</span>
                <select onchange="${l}(this.value)" style="padding: 3px 8px; font-size: 11.5px; border: 1px solid #cbd5e1; border-radius: 5px; background: white; font-weight: 700; color: var(--dalor-navy, #0f172a); cursor: pointer;">
                    ${r.map(g=>`<option value="${g}" ${i===g?"selected":""}>${g}</option>`).join("")}
                    ${d?`<option value="1000" ${i===1e3?"selected":""}>Ver todos</option>`:""}
                </select>
            </div>`:""}
        </div>
    `,{startIndex:s,endIndex:p,totalPages:c,currentPage:m}}window.renderPaginationControls=q;function _e(o){o==="modalNewQuotation"&&(o="modalQuotation");const e=document.getElementById(o);e&&(e.classList.remove("hidden"),e.style.setProperty("display","flex","important"));const t=document.getElementById("btnFloatingLogout");t&&t.style.setProperty("display","none","important")}function ie(o){const e=document.getElementById(o);if(e&&(e.classList.add("hidden"),e.style.setProperty("display","none","important")),document.querySelectorAll(".modal-overlay:not(.hidden):not([style*='display: none']), .modal:not(.hidden):not([style*='display: none'])").length===0){const i=document.getElementById("btnFloatingLogout");i&&i.style.removeProperty("display")}}function pe(o){if(!o||o.tagName!=="INPUT"||o.type!=="number")return;const e=(o.getAttribute("step")||"").trim();/^0\.\d+$/.test(e)&&(o.setAttribute("step","any"),o.getAttribute("inputmode")||o.setAttribute("inputmode","decimal"))}function Ke(){if(typeof document>"u"||window.__dalorNumericStepInit)return;window.__dalorNumericStepInit=!0;const o=()=>document.querySelectorAll('input[type="number"][step^="0."]').forEach(pe);document.readyState==="loading"?document.addEventListener("DOMContentLoaded",o,{once:!0}):o(),document.addEventListener("mousedown",e=>pe(e.target),!0),document.addEventListener("focusin",e=>pe(e.target),!0)}Ke();typeof window<"u"&&(window.openModal=_e,window.closeModal=ie,window.roundNumber=Pe,window.parseLocalizedNumber=ye,window.populateSelect=Xe,window.sortCategoriesNumerically=Je,window.authFetch=De,window.renderPaginationControls=q);let Le=0;function qe(){return window.innerWidth<=768}function Ye(o,e){o&&o.stopPropagation&&o.stopPropagation(),Le=Date.now();const t=document.getElementById(e);if(!t)return;if(qe()){Fe(e);return}const i=t.classList.contains("open");re(),i||t.classList.add("open")}function Fe(o){const e=document.getElementById(o);if(!e)return;const t=e.querySelector(".dropdown-btn"),i=e.querySelector(".dropdown-menu"),a=document.getElementById("mobileSubmenuSheet"),l=document.getElementById("mobileSubmenuTitle"),n=document.getElementById("mobileSubmenuItems");if(!a||!l||!n||!i)return;const r=t?t.querySelector("i"):null,d=t?t.querySelector("span"):null,u=r?r.outerHTML:'<i class="fa-solid fa-layer-group" style="color: var(--dalor-blue);"></i>',f=d?d.innerText:"Opciones del Módulo";l.innerHTML=`${u} <span>${f}</span>`,n.innerHTML="",i.querySelectorAll(".dropdown-item").forEach(m=>{const s=m.cloneNode(!0);s.onclick=p=>{p&&p.stopPropagation&&p.stopPropagation(),ae(),m.onclick&&m.onclick(p)},n.appendChild(s)}),a.classList.add("active"),document.body.style.overflow="hidden"}function ae(o){if(o&&o.target&&o.target.closest(".mobile-submenu-card")&&!o.target.classList.contains("mobile-submenu-close"))return;const e=document.getElementById("mobileSubmenuSheet");e&&e.classList.remove("active"),document.body.style.overflow=""}function re(){document.querySelectorAll(".nav-dropdown").forEach(o=>{o.classList.remove("open")}),ae()}function be(o,e,t=null){re(),["executive","financial","maintenance","quotations","clients","services","projects","dispatch","dashboard","resources","pwa","manual","tree","inbox","expenses-log"].forEach(n=>{const r=document.getElementById(`view-${n}`);r&&r.classList.add("hidden")});const a=document.getElementById(`view-${o}`);a&&a.classList.remove("hidden"),document.querySelectorAll(".nav-dropdown").forEach(n=>n.classList.remove("active"));const l=document.getElementById(`dropdown-${e}`);l&&l.classList.add("active");try{localStorage.setItem("dalor_active_view",o),e&&localStorage.setItem("dalor_active_category",e),sessionStorage.setItem("dalor_active_view",o),e&&sessionStorage.setItem("dalor_active_category",e)}catch{}if(o==="executive"&&typeof window.loadExecutiveDashboard=="function"&&window.loadExecutiveDashboard(),o==="financial"){let n=t||localStorage.getItem("dalor_active_subtab_financial")||sessionStorage.getItem("dalor_active_subtab_financial")||"cxc";const r=window.currentUser||window.State&&window.State.currentUser;if(r){let d={};try{d=typeof r.permissions_json=="string"?JSON.parse(r.permissions_json):r.permissions_json||r.permissions||{}}catch{}if(!((r.username||"").toLowerCase()==="director"||(r.role_name||"").toLowerCase().includes("director")||r.is_superuser===!0)){const f=d.cxc_view!==void 0||d.cxp_view!==void 0||d.bancos_view!==void 0||d.retiros_view!==void 0,c=d.cxc_view!==void 0?!!(d.cxc_view||d.cxc_pay):!f,m=d.cxp_view!==void 0?!!(d.cxp_view||d.cxp_pay):!f,s=d.bancos_view!==void 0?!!d.bancos_view:!f,p=d.retiros_view!==void 0?!!d.retiros_view:!1;n==="cxc"&&c||n==="cxp"&&m||n==="summary"&&s||n==="partners"&&p||(c?n="cxc":m?n="cxp":s?n="summary":p&&(n="partners"))}}typeof window.switchFinancialSubtab=="function"?window.switchFinancialSubtab(n):typeof window.openFinancialSubtab=="function"&&window.openFinancialSubtab(n)}if(o==="maintenance"){const n=t||localStorage.getItem("dalor_active_subtab_maintenance")||sessionStorage.getItem("dalor_active_subtab_maintenance")||"users";typeof window.switchMaintenanceSubtab=="function"?window.switchMaintenanceSubtab(n):typeof window.openMaintenanceSubtab=="function"&&window.openMaintenanceSubtab(n)}if(o==="quotations"&&typeof window.loadQuotations=="function"&&window.loadQuotations(),o==="clients"&&typeof window.loadClients=="function"&&window.loadClients(),o==="services"&&typeof window.loadServices=="function"&&window.loadServices(),o==="projects"){const n=t||localStorage.getItem("dalor_active_subtab_projects")||sessionStorage.getItem("dalor_active_subtab_projects")||"list";typeof window.switchProjectSubtab=="function"?window.switchProjectSubtab(n):typeof window.initProjectPlanningView=="function"&&window.initProjectPlanningView()}if(o==="dispatch"){const n=t||localStorage.getItem("dalor_active_subtab_dispatch")||sessionStorage.getItem("dalor_active_subtab_dispatch")||"list";typeof window.switchDispatchSubtab=="function"?window.switchDispatchSubtab(n):typeof window.initDispatchView=="function"&&window.initDispatchView()}if(o==="dashboard"&&typeof window.loadComparisonDashboard=="function"&&window.loadComparisonDashboard(),o==="resources"){let n=t||localStorage.getItem("dalor_active_subtab_resources")||sessionStorage.getItem("dalor_active_subtab_resources")||"dashboard";const r=window.currentUser||window.State&&window.State.currentUser;if(r){let d={};try{d=typeof r.permissions_json=="string"?JSON.parse(r.permissions_json):r.permissions_json||r.permissions||{}}catch{}if(!((r.username||"").toLowerCase()==="director"||(r.role_name||"").toLowerCase().includes("director")||r.is_superuser===!0)&&(d.recursos_view!==void 0||d.almacen_view!==void 0||d.personal_view!==void 0||d.despacho_view!==void 0||d.alquileres_view!==void 0)){const c=!!(d.recursos_view||d.recursos_edit||d.mantenimiento_vehicular),m=!!(d.almacen_view||d.almacen_adjust),s=!!(d.personal_view||d.personal_edit||d.cuadrillas_assign),p=!!(d.alquileres_view||d.alquileres_create),y=!!(d.despacho_view||d.despacho_create);if(!(["dashboard","fleet","machinery","tools"].includes(n)&&c||n==="materials"&&m||n==="personnel"&&s||n==="rentals"&&p)){if(c)n="dashboard";else if(m)n="materials";else if(s)n="personnel";else if(p)n="rentals";else if(y)return be("dispatch","operaciones")}}}typeof window.switchResourceSubtab=="function"?window.switchResourceSubtab(n):typeof window.openResourceSubtab=="function"&&window.openResourceSubtab(n)}o==="inbox"&&typeof window.loadPendingExpensesInbox=="function"&&window.loadPendingExpensesInbox(),o==="tree"&&typeof window.loadCategoriesTree=="function"&&window.loadCategoriesTree(),o==="expenses-log"&&typeof window.loadExpensesLog=="function"&&window.loadExpensesLog(),window.onViewSwitched&&window.onViewSwitched(o)}window.switchView=be;window.appSwitchView=be;window.isMobileViewport=qe;window.toggleDropdown=Ye;window.openMobileSubmenu=Fe;window.closeMobileSubmenu=ae;window.closeAllDropdowns=re;const je=o=>{Date.now()-Le<350||!o.target.closest(".nav-dropdown")&&!o.target.closest(".dropdown-menu")&&!o.target.closest(".mobile-submenu-card")&&(re(),ae())};document.addEventListener("click",je);document.addEventListener("touchend",je);window.calcFieldBs=function(){var i,a;const o=parseFloat((i=document.getElementById("field_amount_usd"))==null?void 0:i.value)||0,e=parseFloat((a=document.getElementById("globalExchangeRateInput"))==null?void 0:a.value)||EXCHANGE_RATE,t=document.getElementById("field_amount_bs");t&&!isNaN(o)&&(t.value=(o*e).toFixed(2)),le()};window.calcFieldUsd=function(){var i,a;const o=parseFloat((i=document.getElementById("field_amount_bs"))==null?void 0:i.value)||0,e=parseFloat((a=document.getElementById("globalExchangeRateInput"))==null?void 0:a.value)||EXCHANGE_RATE,t=document.getElementById("field_amount_usd");t&&!isNaN(o)&&e>0&&(t.value=(o/e).toFixed(2)),le()};window.onFieldTaxConditionChanged=function(){le()};function le(){var d,u;const o=parseFloat((d=document.getElementById("field_amount_usd"))==null?void 0:d.value)||0,e=((u=document.getElementById("field_is_tax_exempt"))==null?void 0:u.value)==="true",t=e?o:+(o/1.16).toFixed(2),i=e?0:+(o-t).toFixed(2),a=document.getElementById("field_base_amount_usd"),l=document.getElementById("field_tax_amount_usd"),n=document.getElementById("field_base_display"),r=document.getElementById("field_tax_display");a&&(a.value=t.toFixed(2)),l&&(l.value=i.toFixed(2)),n&&(n.innerText=`$${t.toFixed(2)}`),r&&(r.innerText=`$${i.toFixed(2)}`)}window.onValTaxChanged=function(){var n,r;const o=parseFloat((n=document.getElementById("val_amount_usd"))==null?void 0:n.value)||0,e=((r=document.getElementById("val_is_tax_exempt"))==null?void 0:r.value)==="true",t=e?o:+(o/1.16).toFixed(2),i=e?0:+(o-t).toFixed(2),a=document.getElementById("val_base_usd"),l=document.getElementById("val_tax_usd");a&&(a.value=t.toFixed(2)),l&&(l.value=i.toFixed(2))};typeof window<"u"&&(window.updateFieldTaxDisplays=le);function ke(){if(typeof window>"u"||typeof navigator>"u")return!1;const o=navigator.userAgent||"",e=/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(o)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1,t=window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===!0;return e||t}function Ze(o,e="Documento DALOR",t={}){var l;const i=document.getElementById("modalPrintPreviewContent");if(!i)return!1;i.innerHTML=o,i.dataset.skipHeaderBanner=t.skipHeaderBanner?"true":"false";const a=document.getElementById("previewModalTitle");return a&&(a.innerText=e),typeof window.openModal=="function"?window.openModal("modalPrintPreview"):(l=document.getElementById("modalPrintPreview"))==null||l.classList.remove("hidden"),!0}function et(o,e="Documento DALOR",t={}){const i=String(e||"").toLowerCase(),a=t&&t.orientation==="landscape"||t&&t.landscape||i.includes("libro")||i.includes("compras")||i.includes("ventas")||i.includes("matriz"),l=!!(t&&t.skipHeaderBanner||o&&o.dataset&&o.dataset.skipHeaderBanner==="true");let n="";if(typeof o=="string")n=o;else if(o&&o.nodeType){const f=o.cloneNode(!0);f.querySelectorAll('.no-print, button, input[type="button"], input[type="submit"], script').forEach(c=>c.remove()),f.querySelectorAll(".table-wrapper, div").forEach(c=>{c.style&&(c.style.maxHeight&&(c.style.maxHeight="none"),c.style.overflow&&(c.style.overflow="visible"),c.style.overflowY&&(c.style.overflowY="visible"),c.style.overflowX&&(c.style.overflowX="visible"))}),a&&f.querySelectorAll("table").forEach(c=>{let m=-1;c.querySelectorAll("thead th").forEach((p,y)=>{const w=p.textContent.trim().toLowerCase();(w==="acción"||w==="accion")&&(m=y)}),m!==-1&&c.querySelectorAll("tr").forEach(p=>{p.cells&&p.cells[m]&&p.cells[m].remove()})}),n=f.innerHTML}const r=l?"":`
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 8px; border-bottom: 2px solid #002B49; padding-bottom: 4px;">
            <div>
                <h1 style="margin: 0; font-size: ${a?"13px":"15px"}; font-weight: 900; color: #002B49; letter-spacing: -0.2px;">METALMECÁNICA DALOR, C.A.</h1>
                <p style="margin: 2px 0 0; font-size: ${a?"8px":"9.5px"}; color: #475569; font-weight: 600;">RIF: J-31601195-0 &bull; Av. Cámara de las Industrias, Galpón 10, Guacara, Edo. Carabobo</p>
            </div>
            <div style="text-align: right;">
                <h2 style="margin: 0; font-size: ${a?"11px":"13px"}; font-weight: 800; color: #0072B8;">${String(e).replace(/_/g," ")}</h2>
                <p style="margin: 2px 0 0; font-size: ${a?"7.5px":"9px"}; color: #64748b;">Impreso: ${new Date().toLocaleDateString("es-VE")} ${new Date().toLocaleTimeString("es-VE",{hour:"2-digit",minute:"2-digit"})}</p>
            </div>
        </div>
    `;if(ke()||t&&t.forceNativePrint){const f=document.getElementById("dalor_mobile_print_root");f&&f.remove();const c=document.getElementById("dalor_mobile_print_style");c&&c.remove();const m=document.createElement("div");m.id="dalor_mobile_print_root",m.innerHTML=`${r}${n}`;const s=document.createElement("style");s.id="dalor_mobile_print_style",s.textContent=`
            #dalor_mobile_print_root { display: none; }
            @media print {
                @page {
                    size: ${a?"letter landscape":"letter portrait"};
                    margin: ${a?"5mm":"8mm 10mm"};
                }
                html, body {
                    margin: 0 !important;
                    padding: 0 !important;
                    background: #ffffff !important;
                    height: auto !important;
                    overflow: visible !important;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }
                body > *:not(#dalor_mobile_print_root) {
                    display: none !important;
                }
                #dalor_mobile_print_root {
                    display: block !important;
                    position: static !important;
                    width: 100% !important;
                    max-width: 100% !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    background: #ffffff !important;
                    color: #0f172a !important;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif !important;
                }
                #dalor_mobile_print_root .no-print { display: none !important; }
                #dalor_mobile_print_root table {
                    width: 100% !important;
                    max-width: 100% !important;
                    border-collapse: collapse !important;
                    page-break-inside: auto;
                }
                #dalor_mobile_print_root tr { page-break-inside: avoid; break-inside: avoid; }
                #dalor_mobile_print_root thead { display: table-header-group; }
            }
        `,document.head.appendChild(s),document.body.appendChild(m);const p=document.title;document.title=e||p;const y=()=>{document.title=p;const w=document.getElementById("dalor_mobile_print_root");w&&w.remove();const _=document.getElementById("dalor_mobile_print_style");_&&_.remove()};window.addEventListener("afterprint",y,{once:!0}),setTimeout(y,6e4),window.print();return}let d=document.getElementById("dalor_print_iframe");d||(d=document.createElement("iframe"),d.id="dalor_print_iframe",d.style.position="fixed",d.style.right="0",d.style.bottom="0",d.style.width="0",d.style.height="0",d.style.border="0",d.style.visibility="hidden",document.body.appendChild(d));const u=d.contentWindow.document;u.open(),u.write(`
        <!DOCTYPE html>
        <html lang="es">
            <head>
                <meta charset="utf-8">
                <title>${e}</title>
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
                <link rel="stylesheet" href="/css/styles.css?v=2026.09.24.v98.35">
                <style>
                    :root {
                        --dalor-navy: #002B49;
                        --dalor-blue: #0072B8;
                        --dalor-gold: #F5B800;
                        --dalor-coral: #ff4b72;
                        --dalor-cyan: #0284c7;
                        --dalor-emerald: #059669;
                        --dalor-purple: #7c3aed;
                        --dalor-bg: #f1f5f9;
                        --dalor-card-bg: #ffffff;
                        --border-color: #cbd5e1;
                    }
                    * { 
                        box-sizing: border-box; 
                        scrollbar-width: none !important;
                    }
                    ::-webkit-scrollbar {
                        display: none !important;
                        width: 0 !important;
                        height: 0 !important;
                    }
                    body {
                        margin: 0;
                        padding: ${a?"4mm 6mm":"8mm 10mm"};
                        background: #ffffff;
                        color: #0f172a;
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                        font-size: ${a?"8px":"11px"};
                        line-height: 1.25;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    @page {
                        size: ${a?"letter landscape":"letter portrait"};
                        margin: ${a?"5mm":"8mm 10mm"};
                    }
                    @media print {
                        body { padding: 0; margin: 0; background: #fff !important; }
                        .no-print { display: none !important; }
                    }
                    .no-print { display: none !important; }

                    .table-wrapper {
                        max-height: none !important;
                        height: auto !important;
                        overflow: visible !important;
                        overflow-x: visible !important;
                        overflow-y: visible !important;
                        width: 100% !important;
                        border: none !important;
                        box-shadow: none !important;
                        margin-bottom: 6px !important;
                    }
                    table {
                        width: 100% !important;
                        max-width: 100% !important;
                        border-collapse: collapse !important;
                        font-size: ${a?"7.5px":"10px"} !important;
                        table-layout: auto !important;
                        page-break-inside: auto;
                    }
                    tr {
                        page-break-inside: avoid;
                        page-break-after: auto;
                    }
                    thead {
                        display: table-header-group;
                    }
                    th, td {
                        padding: ${a?"2.5px 2px":"6px 8px"} !important;
                        border: 1px solid #94a3b8 !important;
                        white-space: normal !important;
                        word-break: break-word !important;
                        font-size: ${a?"7.5px":"10px"} !important;
                        line-height: 1.15 !important;
                    }
                    thead th {
                        background: #0f172a !important;
                        color: #ffffff !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        text-align: center;
                        font-weight: 800;
                    }
                    /* Barra horizontal compacta para KPI Cards */
                    div[style*="grid-template-columns"] {
                        display: flex !important;
                        flex-direction: row !important;
                        justify-content: space-between !important;
                        gap: 5px !important;
                        margin-bottom: 8px !important;
                        width: 100% !important;
                    }
                    div[style*="grid-template-columns"] > div {
                        flex: 1 1 0 !important;
                        padding: 3px 6px !important;
                        border-radius: 4px !important;
                    }
                    div[style*="grid-template-columns"] span {
                        font-size: 7.5px !important;
                        display: block !important;
                    }
                    div[style*="grid-template-columns"] div[id^="kpi_"] {
                        font-size: ${a?"11px":"13px"} !important;
                        font-weight: 900 !important;
                        margin-top: 1px !important;
                    }
                </style>
            </head>
            <body>
                ${r}
                ${n}
            </body>
        </html>
    `),u.close(),setTimeout(()=>{d.contentWindow.focus(),d.contentWindow.print()},250)}typeof window<"u"&&(window.printElementHtml=et,window.isMobileOrStandalonePrintEnv=ke,window.openMobileSafePrintModal=Ze);var B=window.API_BASE||window.location.origin+"/api/v1";const $=window.authFetch||function(o,e={}){const t=sessionStorage.getItem("dalor_token")||localStorage.getItem("dalor_token")||window.authToken||"",i=Object.assign({},e.headers||{});return t&&(i.Authorization="Bearer "+t),e.body&&!(e.body instanceof FormData)&&!i["Content-Type"]&&(i["Content-Type"]="application/json"),window.fetch(o,Object.assign({},e,{headers:i}))};parseFloat(localStorage.getItem("dalor_exchange_rate"));var me=window.allClients=window.allClients||[],tt=window.allServices=window.allServices||[],fe=window.allProjects=window.allProjects||[],ge=window.allCategories=window.allCategories||[],W=window.allAssets=window.allAssets||[],h=window.allPersonnel=window.allPersonnel||[],X=window.allMaterials=window.allMaterials||[];let k=null,$e=0;const ot=6e4;async function se(o=!1){const e=Date.now();return k||(!o&&e-$e<ot&&window.allClients&&window.allClients.length>0&&window.allPersonnel&&window.allPersonnel.length>0&&window.allAssets&&window.allAssets.length>0?(typeof populatePlanDropdownSelectors=="function"&&populatePlanDropdownSelectors(),Promise.resolve()):(k=(async()=>{try{const[t,i,a,l,n,r,d]=await Promise.all([$(`${B}/clients/`),$(`${B}/services/`),$(`${B}/projects/`),$(`${B}/expenses/categories`),$(`${B}/assets/`),$(`${B}/personnel/`),$(`${B}/materials/`)]),u=t.ok?await t.json():[];window.allClients=me=Array.isArray(u)?u:[];const f=i.ok?await i.json():[];window.allServices=tt=Array.isArray(f)?f:[];const c=a.ok?await a.json():[];window.allProjects=fe=Array.isArray(c)?c:[];const m=l.ok?await l.json():[];window.allCategories=ge=Array.isArray(m)?m:[];const s=n.ok?await n.json():[];window.allAssets=W=Array.isArray(s)?s:[];const p=r.ok?await r.json():[];window.allPersonnel=h=Array.isArray(p)?p:[];const y=d.ok?await d.json():{};window.allMaterials=X=Array.isArray(y.materials)?y.materials:Array.isArray(y)?y:[],$e=Date.now(),K(),populatePlanDropdownSelectors(),updatePendingInboxBadge()}catch(t){console.error("Error al cargar datos maestros:",t)}finally{k=null}})(),k))}function K(){const o=window.allClients&&window.allClients.length>0?window.allClients:Array.isArray(me)?me:[],e=window.allProjects&&window.allProjects.length>0?window.allProjects:Array.isArray(fe)?fe:[],t=window.allCategories&&window.allCategories.length>0?window.allCategories:Array.isArray(ge)?ge:[],i=window.allAssets&&window.allAssets.length>0?window.allAssets:Array.isArray(W)?W:[];window.allMaterials&&window.allMaterials.length>0?window.allMaterials:Array.isArray(X),window.allPersonnel&&window.allPersonnel.length>0?window.allPersonnel:Array.isArray(h);const a=(s,p)=>{const y=document.getElementById(s);if(!y)return;const w=y.value;y.innerHTML=p,w&&(y.value=w)},l='<option value="">-- Seleccione Cliente --</option>'+o.map(s=>`<option value="${s.id}">[${s.code}] ${s.name} (${s.rif||"Sin RIF"})</option>`).join("");if(a("quote_client_id",l),a("new_proj_client_id",l),a("cxc_client_id",l),a("rcp_client_id",l),o.length===1){const s=document.getElementById("quote_client_id");s&&!s.value&&(s.value=String(o[0].id));const p=document.getElementById("new_proj_client_id");p&&!p.value&&(p.value=String(o[0].id))}const n='<option value="">-- Gasto General Sede (Sin Proyecto) --</option>'+e.map(s=>`<option value="${s.id}">${s.code} - ${s.name}</option>`).join("");document.getElementById("field_project_id")&&(document.getElementById("field_project_id").innerHTML=n),document.getElementById("manual_project_id")&&(document.getElementById("manual_project_id").innerHTML=n),document.getElementById("cxc_project_id")&&(document.getElementById("cxc_project_id").innerHTML=n),document.getElementById("cxp_project_id")&&(document.getElementById("cxp_project_id").innerHTML=n),document.getElementById("rcp_project_id")&&(document.getElementById("rcp_project_id").innerHTML='<option value="">-- Sin Proyecto Específico (Anticipo a Cuenta) --</option>'),document.getElementById("mc_project_id")&&(document.getElementById("mc_project_id").innerHTML='<option value="">-- Consumo Interno Taller Central (Gasto Sede) --</option>'+e.map(s=>`<option value="${s.id}">${s.code} - ${s.name}</option>`).join("")),document.getElementById("modal_target_project_id")&&(document.getElementById("modal_target_project_id").innerHTML=e.map(s=>`<option value="${s.id}">${s.code} - ${s.name} (${s.location})</option>`).join("")),document.getElementById("tg_project_id")&&(document.getElementById("tg_project_id").innerHTML='<option value="">-- Seleccione Proyecto Aprobado --</option>'+e.map(s=>`<option value="${s.id}" data-location="${s.location}">${s.code} - ${s.name} (${s.location})</option>`).join(""));const d=sortCategoriesNumerically(t).map(s=>`<option value="${s.id}">[${s.code}] ${s.name}</option>`).join("");document.getElementById("field_category_id")&&(document.getElementById("field_category_id").innerHTML=d),document.getElementById("manual_category_id")&&(document.getElementById("manual_category_id").innerHTML=d);const u='<option value="">-- No Aplica --</option>'+i.map(s=>`<option value="${s.id}">${s.asset_code} - ${s.name}</option>`).join("");document.getElementById("field_asset_id")&&(document.getElementById("field_asset_id").innerHTML=u);const f=(W||[]).filter(s=>(s.asset_type==="vehiculo"||s.asset_type==="camioneta"||s.asset_type==="transporte")&&s.is_active!==!1&&!s.current_project_id&&(s.status==="disponible_base"||s.status==="disponible"||!s.status)&&s.status!=="en_obra"&&s.status!=="en_mantenimiento"&&s.status!=="alquilado_a_tercero"&&s.status!=="desincorporado"),c=`<option value="">-- Seleccione Vehículo de Transporte (${f.length} disp. en base) --</option><option value="none">📍 Sin Vehículo Asignado (Sede Central / Taller / Custodia Interna)</option>`+f.map(s=>`<option value="${s.id}">[${s.asset_code}] ${s.name} (Placa: ${s.license_plate||"S/P"}) - ${s.current_location||"Base"}</option>`).join("");document.getElementById("tg_vehicle_id")&&(document.getElementById("tg_vehicle_id").innerHTML=c);const m='<option value="">-- Seleccione Material --</option>'+X.map(s=>`<option value="${s.id}" data-cost="${s.unit_cost_usd}" data-stock="${s.stock_quantity}" data-unit="${s.unit_measure}">[${s.code}] ${s.name} (${s.stock_quantity} ${s.unit_measure} disp. - $${s.unit_cost_usd}/u)</option>`).join("");if(document.getElementById("me_material_id")&&(document.getElementById("me_material_id").innerHTML=m),document.getElementById("mc_material_id")&&(document.getElementById("mc_material_id").innerHTML=m),h&&h.length>0){const s=h.map(p=>`<option value="${p.id}">[${p.code}] ${p.full_name}${p.role_title?" - "+p.role_title:""}</option>`).join("");document.getElementById("field_reported_by")&&(document.getElementById("field_reported_by").innerHTML=s),document.getElementById("manual_reported_by")&&(document.getElementById("manual_reported_by").innerHTML=s)}if(currentUser&&h&&h.length>0){const s=h.find(p=>p.full_name&&currentUser.username&&p.full_name.toLowerCase().includes(currentUser.username.toLowerCase())||p.role_title&&currentUser.role&&p.role_title.toLowerCase().includes(currentUser.role.toLowerCase()))||h[0];s&&(document.getElementById("field_reported_by")&&(document.getElementById("field_reported_by").value=s.id),document.getElementById("manual_reported_by")&&(document.getElementById("manual_reported_by").value=s.id))}typeof window.populateServiceCategoriesAndUnits=="function"&&window.populateServiceCategoriesAndUnits()}typeof window<"u"&&(window.loadInitialMasterData=se,window.populateSelectDropdowns=K);var nt=window.API_BASE||window.location.origin+"/api/v1";const Me=window.authFetch||function(o,e={}){const t=sessionStorage.getItem("dalor_token")||localStorage.getItem("dalor_token")||window.authToken||"",i=Object.assign({},e.headers||{});return t&&(i.Authorization="Bearer "+t),e.body&&!(e.body instanceof FormData)&&!i["Content-Type"]&&(i["Content-Type"]="application/json"),window.fetch(o,Object.assign({},e,{headers:i}))};let C=localStorage.getItem("dalor_sound_alerts")!=="false",Ce=new Set,Ae=!0;function it(){C=!C,localStorage.setItem("dalor_sound_alerts",C?"true":"false"),ve(),C&&xe()}function ve(){const o=document.getElementById("iconSoundToggle"),e=document.getElementById("textSoundToggle"),t=document.getElementById("iconSoundToggleInbox"),i=document.getElementById("textSoundToggleInbox"),a=document.getElementById("btnSoundToggle");o&&e&&(C?(o.className="fa-solid fa-bell",e.innerText="Sonido: ON",a&&(a.style.color="#fbbf24",a.style.borderColor="#fbbf24")):(o.className="fa-solid fa-bell-slash",e.innerText="Sonido: OFF",a&&(a.style.color="#94a3b8",a.style.borderColor="#334155"))),t&&i&&(C?(t.className="fa-solid fa-bell",t.style.color="#059669",i.innerText="Alertas Sonoras: ON"):(t.className="fa-solid fa-bell-slash",t.style.color="#94a3b8",i.innerText="Alertas Sonoras: OFF"))}function xe(){if(C)try{const o=window.AudioContext||window.webkitAudioContext;if(!o)return;const e=new o,t=e.currentTime,i=e.createOscillator(),a=e.createGain();i.type="sine",i.frequency.setValueAtTime(659.25,t),a.gain.setValueAtTime(.25,t),a.gain.exponentialRampToValueAtTime(.001,t+.35),i.connect(a),a.connect(e.destination),i.start(t),i.stop(t+.35);const l=e.createOscillator(),n=e.createGain();l.type="sine",l.frequency.setValueAtTime(880,t+.12),n.gain.setValueAtTime(.3,t+.12),n.gain.exponentialRampToValueAtTime(.001,t+.55),l.connect(n),n.connect(e.destination),l.start(t+.12),l.stop(t+.55)}catch(o){console.warn("Audio alert error:",o)}}function ze(o){const e=document.getElementById("toastNotificationContainer");if(!e)return;const t=document.createElement("div");t.className="toast-card-live",t.style.cssText=`

        background: #0f172a;

        color: white;

        border: 2px solid #059669;

        border-radius: 12px;

        padding: 12px 14px;

        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.6);

        pointer-events: auto;

        display: flex;

        align-items: flex-start;

        gap: 12px;

        transition: all 0.3s ease;

    `;const i=o.reported_by||"Personal de Campo",a=Number(o.amount_usd||0).toFixed(2),l=o.project_name||"Obra General",n=o.supplier_vendor||"Comercio General";t.innerHTML=`

        <div style="background: rgba(5, 150, 105, 0.2); color: #34d399; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; animation: pulseGlowGreen 2s infinite;">

            <i class="fa-solid fa-file-invoice-dollar"></i>

        </div>

        <div style="flex: 1; min-width: 0;">

            <div style="display: flex; justify-content: space-between; align-items: center;">

                <h4 style="margin: 0; font-size: 13px; font-weight: 800; color: #34d399;">¡Nuevo Comprobante Recibido!</h4>

                <button onclick="this.closest('.toast-card-live').remove()" style="background: none; border: none; color: #94a3b8; font-size: 18px; cursor: pointer; line-height: 1; padding: 0 4px;">&times;</button>

            </div>

            <p style="margin: 3px 0 0 0; font-size: 11px; color: #cbd5e1;"><b>${i}</b> reportó factura en <b>${n}</b></p>

            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">

                <span style="font-size: 13px; font-weight: 900; color: var(--dalor-gold);">$${a} USD <small style="color: #94a3b8; font-weight: 600;">(${l})</small></span>

                <button onclick="switchView('inbox', 'gastos'); this.closest('.toast-card-live').remove();" style="background: #059669; color: white; border: none; padding: 5px 10px; border-radius: 6px; font-size: 11px; font-weight: 800; cursor: pointer; display: flex; align-items: center; gap: 4px;">

                    <i class="fa-solid fa-stamp"></i> Auditar

                </button>

            </div>

        </div>

    `,e.appendChild(t),setTimeout(()=>{t.parentElement&&(t.style.opacity="0",t.style.transform="translateX(60px)",setTimeout(()=>t.remove(),300))},9e3)}async function Ne(){try{if(!currentUser)return;const o=(currentUser.username||"").toLowerCase(),e=(currentUser.role_name||"").toLowerCase();if(o==="campo"||e.includes("supervisor")||e.includes("campo")){const f=document.getElementById("badgeInboxCount"),c=document.getElementById("badgeGastosDropdown");f&&(f.style.display="none"),c&&(c.style.display="none");return}const i=await Me(`${nt}/expenses/inbox/pending`);if(!i.ok)return;const a=await i.json(),l=Array.isArray(a)?a:[],n=l.length,r=document.getElementById("badgeInboxCount");r&&(r.innerText=n,r.style.display=n>0?"inline-block":"none");const d=document.getElementById("badgeGastosDropdown");d&&(d.innerText=n,d.style.display=n>0?"inline-block":"none");const u=new Set(l.map(f=>f.id));if(!Ae){const f=l.filter(c=>!Ce.has(c.id));if(f.length>0){xe(),f.forEach(m=>ze(m));const c=document.getElementById("view-inbox");c&&!c.classList.contains("hidden")&&loadPendingExpensesInbox()}}Ce=u,Ae=!1}catch{}}setInterval(Ne,5e3);ve();setInterval(()=>{Me("/healthz").catch(()=>{})},3e5);typeof window<"u"&&(window.toggleSoundAlerts=it,window.updateSoundToggleUI=ve,window.playNotificationChime=xe,window.showInboxToastNotification=ze,window.updatePendingInboxBadge=Ne);console.log("--> DALOR SIGO-P CORE (Modular Facade) INITIALIZED");var H=window.API_BASE||window.location.origin+"/api/v1",V=window.allClients=window.allClients||[],Q=window.allServices=window.allServices||[];window.allProjects=window.allProjects||[];window.allCategories=window.allCategories||[];window.allMaterials=window.allMaterials||[];window.EXCHANGE_RATE=window.EXCHANGE_RATE||850;window.BCV_DATA=window.BCV_DATA||{rate:850,source:"BCV Oficial"};window.authToken=window.authToken||localStorage.getItem("dalor_token")||null;const at=["Fabricación Metalmecánica","Montaje e Instalación en Sitio","Mantenimiento Industrial & Paradas","Soldadura Especializada & Pailería","Mecanizado & Torno","Arenado y Pintura Industrial","Obras Civiles & Eléctricas Asociadas"];typeof window<"u"&&(window.OFFICIAL_DALOR_APU_CATEGORIES=at);function G(o,e={}){var t=sessionStorage.getItem("dalor_token")||localStorage.getItem("dalor_token")||window.authToken||"",i=Object.assign({},e.headers||{});return t&&(i.Authorization="Bearer "+t),e.body&&!(e.body instanceof FormData)&&!i["Content-Type"]&&(i["Content-Type"]="application/json"),e.body instanceof FormData&&delete i["Content-Type"],window.fetch(o,Object.assign({},e,{headers:i}))}let J=[],A=1,Oe=10,Y="",P="",Z="",ee="";function rt(o){A=o,I();const e=document.getElementById("quotationsTableBody");e&&e.scrollIntoView({behavior:"smooth",block:"nearest"})}function lt(o){Oe=parseInt(o)||10,A=1,I()}function st(o){Y=(o||"").trim().toLowerCase(),A=1,I()}function dt(o){P=(o||"").trim().toLowerCase(),A=1,I()}function ct(){var o,e;Z=((o=document.getElementById("quoteFilterDateFrom"))==null?void 0:o.value)||"",ee=((e=document.getElementById("quoteFilterDateTo"))==null?void 0:e.value)||"",A=1,I()}function ut(){Y="",P="",Z="",ee="";const o=document.getElementById("quoteSearchInput");o&&(o.value="");const e=document.getElementById("quoteStatusFilter");e&&(e.value="");const t=document.getElementById("quoteFilterDateFrom");t&&(t.value="");const i=document.getElementById("quoteFilterDateTo");i&&(i.value=""),A=1,I()}function I(){const o=document.getElementById("quotationsTableBody");if(!o)return;let e=J||[];if(Y){const n=Y;e=e.filter(r=>r.quote_number&&r.quote_number.toLowerCase().includes(n)||r.client&&r.client.name&&r.client.name.toLowerCase().includes(n)||r.project_title&&r.project_title.toLowerCase().includes(n))}if(P&&(e=e.filter(n=>{const r=(n.status||"").toLowerCase();return P==="declinado"||P==="rechazado"?r==="declinado"||r==="rechazado":r===P})),Z&&(e=e.filter(n=>n.created_at&&n.created_at.substring(0,10)>=Z)),ee&&(e=e.filter(n=>n.created_at&&n.created_at.substring(0,10)<=ee)),e.length===0){o.innerHTML='<tr><td colspan="8" style="text-align: center; padding: 20px; color: #94a3b8;">No se encontraron cotizaciones con los criterios seleccionados.</td></tr>';const n=document.getElementById("quotationsPaginationContainer");n&&(n.innerHTML="");return}const t=typeof window.renderPaginationControls=="function"?window.renderPaginationControls:typeof q=="function"?q:()=>({startIndex:0,endIndex:e.length}),{startIndex:i,endIndex:a}=t({containerId:"quotationsPaginationContainer",totalItems:e.length,currentPage:A,pageSize:Oe,onPageChange:"goToQuotationsPage",onPageSizeChange:"changeQuotationsPageSize",itemLabel:"cotización(es)",pageSizeOptions:[10,20,50,100]}),l=e.slice(i,a);o.innerHTML=l.map(n=>{const r=n.client?n.client.name:"Cliente General",d=(n.status||"borrador").toLowerCase(),u=d==="aprobado",f=d==="declinado"||d==="rechazado",c=Number(n.subtotal_usd||0),m=Number(n.tax_usd||0),s=Number(n.total_usd||0);let p="#f1f5f9",y="#475569",w="1px solid #e2e8f0",_=d.toUpperCase();return u?(p="#dcfce7",y="#166534",w="1px solid #bbf7d0",_="APROBADO"):f&&(p="#fee2e2",y="#991b1b",w="1px solid #fecaca",_="DECLINADO"),`
        <tr>
            <td style="font-weight: 800; color: var(--dalor-blue);">
                ${n.quote_number}
                <div style="font-size: 10px; color: #64748b; font-weight: normal; margin-top: 2px;">
                    <i class="fa-regular fa-calendar-days" style="color: var(--dalor-gold);"></i> ${n.created_at?n.created_at.includes("-")?(g=>`${g[2]}/${g[1]}/${g[0]}`)(n.created_at.substring(0,10).split("-")):new Date(n.created_at).toLocaleDateString("es-VE"):"-"}
                </div>
            </td>
            <td style="font-weight: 600;">${r}</td>
            <td>${n.project_title}</td>
            <td style="font-weight: 700;">$${c.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
            <td style="color: ${m===0?"#10b981":"#64748b"}; font-weight: 700;">
                ${m===0?"EXENTO (0%)":`$${m.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`}
            </td>
            <td style="font-weight: 800; color: var(--dalor-navy);">$${s.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
            <td>
                <span style="font-size: 10px; padding: 3px 8px; border-radius: 9999px; font-weight: 800; background: ${p}; color: ${y}; border: ${w}; display: inline-block;">
                    ${_}
                </span>
            </td>
            <td style="text-align: center; white-space: nowrap;">
                <button onclick="editQuotation(${n.id})" class="btn-secondary" style="padding: 4px 8px; font-size: 11px; margin-right: 4px; color: #0284c7; font-weight: 700;" title="Re-editar Cotización">
                    <i class="fa-solid fa-pen-to-square"></i> Re-editar
                </button>
                <button onclick="printQuotation(${n.id})" class="btn-secondary" style="padding: 4px 8px; font-size: 11px;" title="Imprimir / Exportar Cotización">
                    <i class="fa-solid fa-print"></i>
                </button>
                ${u?`
                    <span style="font-size: 11px; color: #059669; font-weight: bold; margin-left: 6px;"><i class="fa-solid fa-check-circle"></i> Obra Activa</span>
                `:f?`
                    <button onclick="reopenQuotation(${n.id})" class="btn-secondary" style="padding: 4px 8px; font-size: 11px; margin-left: 4px; color: #0284c7; border: 1px solid #bae6fd; font-weight: 600;" title="Reabrir a Borrador para renegociar">
                        <i class="fa-solid fa-rotate-left"></i> Reabrir
                    </button>
                `:`
                    <button onclick="convertQuoteToProject(${n.id})" class="btn-primary" style="padding: 4px 8px; font-size: 11px; margin-left: 4px; background: #059669;" title="Aprobar y Convertir en Proyecto">
                        <i class="fa-solid fa-check"></i> Convertir en Proyecto
                    </button>
                    <button onclick="declineQuotation(${n.id})" class="btn-secondary" style="padding: 4px 8px; font-size: 11px; margin-left: 4px; color: #dc2626; border: 1px solid #fecaca; font-weight: 600;" title="Marcar como Declinado por el cliente">
                        <i class="fa-solid fa-xmark"></i> Declinó
                    </button>
                `}
            </td>
        </tr>`}).join("")}async function pt(){const o=document.getElementById("quotationsTableBody"),e=Array.isArray(J)&&J.length>0;e?I():o&&(o.innerHTML='<tr><td colspan="8" style="text-align: center; padding: 20px; color: #94a3b8;"><i class="fa-solid fa-spinner fa-spin"></i> Cargando cotizaciones...</td></tr>');try{const t=!V||V.length===0||!Q||Q.length===0;let i,a,l;if(t){if([i,a,l]=await Promise.all([G(`${H}/quotations/`),G(`${H}/clients/`),G(`${H}/services/`)]),a&&a.ok){const r=await a.json();V=Array.isArray(r)?r:[],window.allClients=V}if(l&&l.ok){const r=await l.json();Q=Array.isArray(r)?r:[],window.allServices=Q}}else i=await G(`${H}/quotations/`);try{typeof window.populateSelectDropdowns=="function"?window.populateSelectDropdowns():typeof K=="function"&&K()}catch(r){console.warn("Aviso al poblar dropdowns de cotizaciones:",r)}if(!i.ok)throw new Error("Error HTTP "+i.status);const n=await i.json();J=Array.isArray(n)?n:[],I()}catch(t){console.error("Error al cargar cotizaciones:",t),!e&&o&&(o.innerHTML=`<tr><td colspan="8" style="text-align: center; color: #e11d48; padding: 20px;">Error al cargar cotizaciones: ${t.message||"Error de conexión"}</td></tr>`)}}typeof window<"u"&&(window.goToQuotationsPage=rt,window.changeQuotationsPageSize=lt,window.onQuotationSearchInput=st,window.onQuotationStatusFilterChange=dt,window.onQuotationDateFilterChange=ct,window.clearQuotationFilters=ut,window.renderQuotationsPaginated=I,window.loadQuotations=pt);var v=window.API_BASE||window.location.origin+"/api/v1",S=window.allClients=window.allClients||[],D=window.allServices=window.allServices||[],Te=window.allProjects=window.allProjects||[];window.allCategories=window.allCategories||[];window.allMaterials=window.allMaterials||[];var te=window.EXCHANGE_RATE=window.EXCHANGE_RATE||850;window.BCV_DATA=window.BCV_DATA||{rate:850,source:"BCV Oficial"};window.authToken=window.authToken||localStorage.getItem("dalor_token")||null;const mt=["Fabricación Metalmecánica","Montaje e Instalación en Sitio","Mantenimiento Industrial & Paradas","Soldadura Especializada & Pailería","Mecanizado & Torno","Arenado y Pintura Industrial","Obras Civiles & Eléctricas Asociadas"];typeof window<"u"&&(window.OFFICIAL_DALOR_APU_CATEGORIES=mt);function x(o,e={}){var t=sessionStorage.getItem("dalor_token")||localStorage.getItem("dalor_token")||window.authToken||"",i=Object.assign({},e.headers||{});return t&&(i.Authorization="Bearer "+t),e.body&&!(e.body instanceof FormData)&&!i["Content-Type"]&&(i["Content-Type"]="application/json"),e.body instanceof FormData&&delete i["Content-Type"],window.fetch(o,Object.assign({},e,{headers:i}))}let oe=0;async function ft(){var r;oe=0;const o=document.getElementById("edit_quotation_id");o&&(o.value="");const e=document.getElementById("modalQuotationTitle");e&&(e.innerHTML='<i class="fa-solid fa-calculator" style="color: var(--dalor-blue);"></i> Armar Presupuesto / Cotización Formal (APU)');const t=document.getElementById("btnSubmitQuotation");t&&(t.innerHTML='<i class="fa-solid fa-floppy-disk"></i> Guardar Presupuesto');const i=document.getElementById("quoteForm");i&&i.reset(),document.getElementById("quote_coletilla_divisas")&&(document.getElementById("quote_coletilla_divisas").checked=!0),document.getElementById("quote_coletilla_modalidad")&&(document.getElementById("quote_coletilla_modalidad").checked=!0),document.getElementById("quote_coletilla_bolivares")&&(document.getElementById("quote_coletilla_bolivares").checked=!1),document.getElementById("quote_notes")&&(document.getElementById("quote_notes").value=""),document.getElementById("quote_execution_time")&&(document.getElementById("quote_execution_time").value="15 días hábiles"),document.getElementById("quote_date")&&(document.getElementById("quote_date").value=new Date().toISOString().substring(0,10)),document.getElementById("quote_validity")&&(document.getElementById("quote_validity").value=15);const a=document.getElementById("quoteClientRiskAlert");a&&(a.style.display="none");const l=document.getElementById("quoteItemsList");l&&(l.innerHTML="");try{if((window.allClients&&window.allClients.length>0?window.allClients:S||[]).length===0){const u=window.authToken||localStorage.getItem("dalor_token")||null,f=u?{Authorization:`Bearer ${u}`}:{},c=await x(`${v}/clients/`,{headers:f});if(c.ok){const m=await c.json();S=window.allClients=Array.isArray(m)?m:[]}}if(!window._servicesLoaded){const u=window.authToken||localStorage.getItem("dalor_token")||null,f=u?{Authorization:`Bearer ${u}`}:{},c=await x(`${v}/services/`,{headers:f});if(c.ok){const m=await c.json();D=window.allServices=Array.isArray(m)?m:[],window._servicesLoaded=!0}}}catch(d){console.warn("Error cargando clientes o servicios para cotización:",d)}typeof window.populateSelectDropdowns=="function"&&window.populateSelectDropdowns();const n=document.getElementById("quote_client_id");if(n){const d=window.allClients&&window.allClients.length>0?window.allClients:S||[];if(d.length>0){let u='<option value="">-- Seleccione Cliente --</option>'+d.map(f=>`<option value="${f.id}">[${f.code}] ${f.name} (${f.rif||"Sin RIF"})</option>`).join("");n.innerHTML=u,d.length===1&&(n.value=String(d[0].id))}}document.getElementById("quote_tax_type")&&(document.getElementById("quote_tax_type").value="16"),document.getElementById("quote_tax_percent")&&(document.getElementById("quote_tax_percent").value="16"),document.getElementById("quote_execution_time")&&(document.getElementById("quote_execution_time").value="15 días hábiles"),document.getElementById("quote_currency")&&(document.getElementById("quote_currency").value="USD"),document.getElementById("quote_coletilla_divisas")&&(document.getElementById("quote_coletilla_divisas").checked=!1),document.getElementById("quote_coletilla_modalidad")&&(document.getElementById("quote_coletilla_modalidad").checked=!1),document.getElementById("quote_notes")&&(document.getElementById("quote_notes").value=""),ne(),T(),Re(),typeof window.openModal=="function"?window.openModal("modalQuotation"):(r=document.getElementById("modalQuotation"))==null||r.classList.remove("hidden")}function gt(){const o=document.getElementById("quote_tax_type").value;document.getElementById("quote_tax_percent").value=o,T()}function ne(o=null){oe++;const e=document.getElementById("quoteItemsList");if(!e)return;const t=`quote_row_${oe}`,a=`<option value="">${D&&D.length>0?"-- Partida del Catálogo --":"-- Catálogo en blanco (escriba partida manual) --"}</option>`+(D||[]).map(c=>{const m=o&&(String(o.service_id)===String(c.id)||String(o.item_code)===String(c.code));return`<option value="${c.id}" data-code="${c.code}" data-unit="${c.unit_measure}" data-price="${c.unit_price_usd}" ${m?"selected":""}>[${c.code}] ${c.name} ($${c.unit_price_usd}/${c.unit_measure})</option>`}).join(""),l=o?(o.description||"").replaceAll('"',"&quot;"):"",n=o&&o.unit_measure||"Global",r=o&&o.quantity!==void 0?o.quantity:1,d=o&&o.unit_price_usd!==void 0?o.unit_price_usd:0,u=(r*d).toFixed(2),f=document.createElement("div");f.id=t,f.style.cssText="display: grid; grid-template-columns: 4fr 1fr 1fr 1fr 1fr 30px; gap: 6px; background: white; padding: 8px; border-radius: 8px; border: 1px solid #cbd5e1; align-items: center;",f.innerHTML=`

        <div>

            <select class="form-select q-srv-select" style="font-size: 11px; padding: 5px;" onchange="onServiceSelected('${t}')">

                ${a}

            </select>

            <input type="text" class="form-input q-desc" placeholder="Descripción detallada de la partida / APU" value="${l}" autocomplete="off" style="font-size: 11px; padding: 4px 6px; margin-top: 4px;" required>

        </div>

        <div>
            <input type="text" class="form-input q-unit" list="datalist_units" placeholder="Und / Medida" value="${n}" style="font-size: 11px; padding: 5px; font-weight: 700; color: #1e293b;" title="Selecciona o escribe cualquier unidad de medida (ej: Ton, Kg, m, Pulg-Diam, HH, Und)">
            <datalist id="datalist_units">
                ${Array.from(new Set(["Global","Und","Pza","m","m²","m³","ml","Kg","Ton","Litro","Galón","Horas","HH","Días","Punto","Juego","Pulg-Diam",...(D||[]).map(c=>(c.unit_measure||"").trim()).filter(Boolean)])).map(c=>`<option value="${c}">`).join("")}
            </datalist>
        </div>

        <div>
            <input type="text" inputmode="decimal" class="form-input q-qty" placeholder="Cant" value="${r}" oninput="recalcQuotationTotals()" autocomplete="off" style="font-size: 11px; padding: 5px; font-weight: bold;" required>
        </div>

        <div>
            <input type="text" inputmode="decimal" class="form-input q-price" placeholder="P. Unit ($)" value="${d}" oninput="recalcQuotationTotals()" autocomplete="off" style="font-size: 11px; padding: 5px; font-weight: bold; color: var(--dalor-blue);" required>
        </div>

        <div>
            <input type="text" class="form-input q-total" placeholder="Total ($)" value="$${u}" style="font-size: 11px; padding: 5px; font-weight: 800;" readonly>
        </div>

        <div style="text-align: center;">

            <button type="button" onclick="removeQuotationRow('${t}')" style="background: none; border: none; color: #ef4444; font-size: 16px; cursor: pointer;">&times;</button>

        </div>

    `,e.appendChild(f)}function wt(o){const e=document.getElementById(o);e&&e.remove(),T()}function yt(o){const e=document.getElementById(o);if(!e)return;const t=e.querySelector(".q-srv-select"),i=t?t.options[t.selectedIndex]:null;i&&i.value&&(e.querySelector(".q-desc").value=i.text.replace(/\[.*?\]\s*/,"").split(" ($")[0],e.querySelector(".q-unit").value=i.getAttribute("data-unit")||"Global",e.querySelector(".q-price").value=parseFloat(i.getAttribute("data-price")||0).toFixed(2)),T()}function T(){var c;const o=document.querySelectorAll("#quoteItemsList > div");let e=0;o.forEach(m=>{const s=m.querySelector(".q-qty"),p=m.querySelector(".q-price"),y=m.querySelector(".q-total"),w=parseLocalizedNumber(s?s.value:0),_=parseLocalizedNumber(p?p.value:0),g=w*_;y&&(y.value=`$${g.toFixed(2)}`),e+=g});const t=parseFloat(document.getElementById("quote_tax_percent")?document.getElementById("quote_tax_percent").value:16)||0,i=e*(t/100),a=e+i,l=document.getElementById("quote_subtotal_display"),n=document.getElementById("quote_tax_display"),r=document.getElementById("quote_total_display"),d=(((c=document.getElementById("quote_currency"))==null?void 0:c.value)||"USD").toUpperCase(),u=document.getElementById("quote_bcv_banner_box");u&&(u.style.display=d==="VES"?"block":"none");const f=typeof te<"u"?te:850;if(d==="VES"){const m=e*f,s=i*f,p=a*f;l&&(l.innerHTML=`$${e.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}<br><span style="font-size:11px; color:#fde047;">Bs. ${m.toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2})}</span>`),n&&(n.innerHTML=t===0?"EXENTO (0%)":`$${i.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}<br><span style="font-size:11px; color:#fde047;">Bs. ${s.toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2})}</span>`),r&&(r.innerHTML=`$${a.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}<br><span style="font-size:12px; color:#fde047;">Bs. ${p.toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2})}</span>`)}else l&&(l.innerText=`$${e.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`),n&&(n.innerText=t===0?"EXENTO (0%)":`$${i.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`),r&&(r.innerText=`$${a.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`)}function Re(){T()}async function _t(o){var e;try{const t=window.authToken||localStorage.getItem("dalor_token")||null,i=t?{Authorization:`Bearer ${t}`}:{};if((window.allClients&&window.allClients.length>0?window.allClients:S||[]).length===0){const m=await x(`${v}/clients/`,{headers:i});if(m.ok){const s=await m.json();S=window.allClients=Array.isArray(s)?s:[]}}if(!window._servicesLoaded){const m=await x(`${v}/services/`,{headers:i});if(m.ok){const s=await m.json();D=window.allServices=Array.isArray(s)?s:[],window._servicesLoaded=!0}}typeof window.populateSelectDropdowns=="function"&&window.populateSelectDropdowns();const l=await x(`${v}/quotations/${o}`,{headers:i});if(!l.ok)throw new Error("No se pudo cargar la cotización para edición.");const n=await l.json(),r=document.getElementById("edit_quotation_id");r&&(r.value=n.id);const d=document.getElementById("modalQuotationTitle");d&&(d.innerHTML=`<i class="fa-solid fa-pen-to-square" style="color: var(--dalor-gold);"></i> Re-editar Presupuesto / Cotización [${n.quote_number}]`);const u=document.getElementById("btnSubmitQuotation");u&&(u.innerHTML='<i class="fa-solid fa-floppy-disk"></i> Guardar Cambios de Presupuesto');const f=document.getElementById("quote_client_id");if(f){const m=window.allClients&&window.allClients.length>0?window.allClients:S||[];if(m.length>0){let s='<option value="">-- Seleccione Cliente --</option>'+m.map(p=>`<option value="${p.id}">[${p.code}] ${p.name} (${p.rif||"Sin RIF"})</option>`).join("");f.innerHTML=s}n.client_id&&(f.value=String(n.client_id))}if(document.getElementById("quote_title")&&(document.getElementById("quote_title").value=n.project_title||""),document.getElementById("quote_location")&&(document.getElementById("quote_location").value=n.location||"Sede Central"),document.getElementById("quote_date")){let m="";n.created_at?m=n.created_at.substring(0,10):m=new Date().toISOString().substring(0,10),document.getElementById("quote_date").value=m}document.getElementById("quote_execution_time")&&(document.getElementById("quote_execution_time").value=n.execution_time||"15 días hábiles"),document.getElementById("quote_validity")&&(document.getElementById("quote_validity").value=n.validity_days||15),document.getElementById("quote_currency")&&(document.getElementById("quote_currency").value=n.currency||"USD"),document.getElementById("quote_tax_percent")&&(document.getElementById("quote_tax_percent").value=n.tax_percent!==void 0&&n.tax_percent!==null?n.tax_percent:n.tax_usd>0?16:0),document.getElementById("quote_notes")&&(document.getElementById("quote_notes").value=n.notes||""),document.getElementById("quote_coletilla_divisas")&&(document.getElementById("quote_coletilla_divisas").checked=n.coletilla_divisas!==!1),document.getElementById("quote_coletilla_modalidad")&&(document.getElementById("quote_coletilla_modalidad").checked=n.coletilla_modalidad!==!1),document.getElementById("quote_coletilla_bolivares")&&(document.getElementById("quote_coletilla_bolivares").checked=!!n.coletilla_bolivares);const c=document.getElementById("quoteItemsList");c&&(c.innerHTML="",oe=0,n.items&&n.items.length>0?n.items.forEach(m=>ne(m)):ne()),T(),typeof window.openModal=="function"?window.openModal("modalQuotation"):(e=document.getElementById("modalQuotation"))==null||e.classList.remove("hidden")}catch(t){console.error("Error al re-editar presupuesto:",t),alert("Error cargando presupuesto: "+t.message)}}async function bt(o){var c,m;o&&o.preventDefault&&o.preventDefault();const e=document.getElementById("quote_client_id"),t=e?parseInt(e.value):null;if(!t){alert("Por favor selecciona un cliente de la lista.");return}const i=document.querySelectorAll("#quoteItemsList > div");let a=[];if(i.forEach(s=>{const p=s.querySelector(".q-srv-select"),y=p&&p.value?parseInt(p.value):null,w=p?p.options[p.selectedIndex]:null,_=w?w.getAttribute("data-code"):null,g=s.querySelector(".q-desc")?s.querySelector(".q-desc").value:"",b=s.querySelector(".q-unit")?s.querySelector(".q-unit").value:"Global",ce=s.querySelector(".q-qty")?s.querySelector(".q-qty").value:"1",ue=s.querySelector(".q-price")?s.querySelector(".q-price").value:"0",Ie=parseLocalizedNumber(ce)||1,Be=parseLocalizedNumber(ue)||0;a.push({service_id:y,item_code:_,description:g,unit_measure:b,quantity:Ie,unit_price_usd:Be,total_usd:Number((Ie*Be).toFixed(2))})}),a.length===0){alert("Agrega al menos una partida a la cotización.");return}const l=document.getElementById("edit_quotation_id")?document.getElementById("edit_quotation_id").value:"",n=!!l,r=document.getElementById("quote_date")?document.getElementById("quote_date").value:"";let d;r&&(d=`${r}T12:00:00`);const u={client_id:t,project_title:document.getElementById("quote_title").value,location:document.getElementById("quote_location").value||"Sede Central",execution_time:(document.getElementById("quote_execution_time").value||"").trim()||"15 días hábiles",currency:document.getElementById("quote_currency").value||"USD",validity_days:parseInt(document.getElementById("quote_validity")?document.getElementById("quote_validity").value:15)||15,tax_percent:parseLocalizedNumber((c=document.getElementById("quote_tax_percent"))==null?void 0:c.value)||0,exchange_rate:typeof te<"u"?te:850,notes:(((m=document.getElementById("quote_notes"))==null?void 0:m.value)||"").trim(),coletilla_divisas:document.getElementById("quote_coletilla_divisas")?document.getElementById("quote_coletilla_divisas").checked:!1,coletilla_modalidad:document.getElementById("quote_coletilla_modalidad")?document.getElementById("quote_coletilla_modalidad").checked:!1,coletilla_bolivares:document.getElementById("quote_coletilla_bolivares")?document.getElementById("quote_coletilla_bolivares").checked:!1,created_at:d,items:a},f=document.getElementById("btnSubmitQuotation");f&&(f.disabled=!0,f.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Guardando...');try{const s=n?`${v}/quotations/${l}`:`${v}/quotations/`,y=await x(s,{method:n?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(u)});if(!y.ok){let g="Error al guardar el presupuesto";try{const b=await y.json();b&&b.detail&&(g=typeof b.detail=="string"?b.detail:JSON.stringify(b.detail))}catch{}throw new Error(g)}const w=await y.json();ie("modalQuotation");const _=document.getElementById("quoteForm")||document.getElementById("quotationForm");_&&_.reset(),document.getElementById("edit_quotation_id")&&(document.getElementById("edit_quotation_id").value=""),typeof showToastNotification=="function"?showToastNotification(n?`Presupuesto ${w.quote_number||""} actualizado con éxito`:`Presupuesto ${w.quote_number||""} emitido con éxito`,"success"):typeof showToast=="function"?showToast(n?`Presupuesto ${w.quote_number||""} actualizado con éxito`:"Presupuesto creado con éxito","success"):alert(n?"Presupuesto actualizado con éxito.":"Presupuesto creado con éxito."),await loadQuotations()}catch(s){console.error("Error al guardar presupuesto:",s),typeof Swal<"u"?Swal.fire({icon:"error",title:"Error al Guardar Presupuesto",text:s.message||String(s)}):alert("Error al guardar presupuesto: "+s.message)}finally{f&&(f.disabled=!1,f.innerHTML='<i class="fa-solid fa-floppy-disk"></i> Guardar Presupuesto')}}function vt(){const o=document.getElementById("converting_quotation_id");o&&(o.value=""),sessionStorage.removeItem("dalor_active_converting_quote_id");const e=document.getElementById("quote_conversion_banner");e&&e.classList.add("hidden");const t=document.getElementById("projectCreateForm");t&&t.reset(),switchProjectSubtab("list")}async function xt(o){try{if(sessionStorage.setItem("dalor_active_converting_quote_id",String(o)),!S||S.length===0)try{const p=await x(`${v}/clients/`);p.ok&&(S=await p.json())}catch{}const e=await x(`${v}/quotations/${o}`);if(!e.ok)throw new Error("No se pudo cargar la información del presupuesto.");const t=await e.json();switchView("projects","proyectos"),switchProjectSubtab("form"),typeof window.populatePlanDropdownSelectors=="function"&&window.populatePlanDropdownSelectors();const i=document.getElementById("converting_quotation_id");i&&(i.value=t.id);const a=document.getElementById("quote_conversion_banner"),l=document.getElementById("quote_conversion_text");a&&a.classList.remove("hidden");const n=t.client?t.client.name:t.client_name||"Cliente";l&&(l.innerText=`Presupuesto [${t.quote_number}] para ${n}. Monto: $${t.total_usd.toLocaleString("en-US",{minimumFractionDigits:2})}. Revisa y completa los campos a continuación:`);const r=document.getElementById("new_proj_code");if(r&&(r.readOnly=!0,r.style.backgroundColor="#f1f5f9",r.style.cursor="not-allowed",x(`${v}/projects/next-code`).then(p=>p.json()).then(p=>{p&&p.next_code&&r&&(r.value=p.next_code)}).catch(p=>{console.warn("Fallback cálculo código proyecto:",p);const y=(Te?Te.length:0)+1;r&&(r.value=`PRJ-2026-${String(y).padStart(3,"0")}`)})),document.getElementById("new_proj_name")&&(document.getElementById("new_proj_name").value=t.project_title||""),document.getElementById("new_proj_start_date")){let p=(t.created_at||"").substring(0,10);document.getElementById("new_proj_start_date").value=p||new Date().toISOString().substring(0,10)}const d=document.getElementById("new_proj_client_id");d&&t.client_id&&(d.value=String(t.client_id));const u=(t.location||"").trim(),f=!u||u.toLowerCase().includes("sede")||u.toLowerCase().includes("central")||u.toLowerCase().includes("taller")||u.toLowerCase().includes("guacara");typeof setProjectType=="function"?setProjectType(f?"sede":"foraneo"):typeof window.setProjectType=="function"&&window.setProjectType(f?"sede":"foraneo"),document.getElementById("new_proj_location")&&(document.getElementById("new_proj_location").value=u||(f?"Sede Central (Taller Guacara)":""));let c=30;if(t.execution_time){const p=t.execution_time.match(/\d+/);p&&(c=parseInt(p[0]))}document.getElementById("new_proj_duration")&&(document.getElementById("new_proj_duration").value=c),document.getElementById("new_proj_contract")&&(document.getElementById("new_proj_contract").value=t.total_usd.toFixed(2));let m=`Obra adjudicada bajo Presupuesto ${t.quote_number}.
Partidas y APU contratadas:
`;t.items&&t.items.length>0?m+=t.items.map((p,y)=>`${y+1}. [${p.item_code||"SER"}] ${p.description} (Cant: ${p.quantity} ${p.unit_measure||"Global"})`).join(`
`):m+=t.project_title,document.getElementById("new_proj_scope")&&(document.getElementById("new_proj_scope").value=m),document.getElementById("new_proj_labor")&&(document.getElementById("new_proj_labor").value="0.00"),document.getElementById("new_proj_fuel")&&(document.getElementById("new_proj_fuel").value="0.00"),document.getElementById("new_proj_tools")&&(document.getElementById("new_proj_tools").value="0.00"),document.getElementById("new_proj_services")&&(document.getElementById("new_proj_services").value="0.00"),typeof updatePlanMaterialsCostTotal=="function"?updatePlanMaterialsCostTotal():typeof window.updatePlanMaterialsCostTotal=="function"?window.updatePlanMaterialsCostTotal():document.getElementById("new_proj_materials")&&(document.getElementById("new_proj_materials").value="0.00");const s=document.getElementById("projectPhasesContainer");s&&typeof addProjectPhaseRow=="function"&&(s.innerHTML="",window.phaseRowsCount=0,addProjectPhaseRow("Fase 1: Ejecución del Proyecto",[],c,0)),recalcProjectBudgetPreview(),window.scrollTo({top:0,behavior:"smooth"})}catch(e){console.error("Error al convertir presupuesto:",e),alert("Error al vincular presupuesto: "+e.message)}}async function Ue(o){const e=document.getElementById("quoteClientRiskAlert"),t=document.getElementById("quoteClientRiskDetails");if(!e||!o){e&&(e.style.display="none");return}try{const i=await x(`${v}/clients/${o}/credit-risk`);if(!i.ok){e.style.display="none";return}const a=await i.json();if(a&&a.has_risk){let l=(a.bad_debts||[]).map(n=>`"¢ <strong>${n.invoice_number||"Doc"}</strong>: $${(n.amount_usd||0).toFixed(2)} USD <em>(${n.reason||"Sin motivo"})</em>`).join("<br>");t&&(t.innerHTML=`
                    Este cliente posee antecedentes de <strong>cuenta incobrable / castigada</strong> por un total de <strong>$${(a.total_bad_debt_usd||0).toFixed(2)} USD</strong>.<br>
                    <div style="margin-top: 4px; padding: 4px 6px; background: rgba(255,255,255,0.7); border-radius: 4px;">${l}</div>
                    <span style="font-size: 10px; color: #881337; margin-top: 4px; display: block;">
                        <strong>Decisión Operativa:</strong> Puede autorizar emitir esta cotización bajo supervisión comercial o cambiar a otro cliente.
                    </span>
                `),e.style.display="block",window.quoteClientRiskDismissed=!1}else e.style.display="none",window.quoteClientRiskDismissed=!0}catch(i){console.warn("Error al verificar riesgo crediticio:",i),e&&(e.style.display="none")}}function ht(o){if(!o){const e=document.getElementById("quoteClientRiskAlert");e&&(e.style.display="none");return}Ue(o)}function Et(){const o=document.getElementById("quoteClientRiskAlert");o&&(o.style.display="none"),window.quoteClientRiskDismissed=!0;const e=document.getElementById("quote_client_id"),t=e?e.options[e.selectedIndex]:null;t&&console.log(`[Riesgo Crediticio] Cliente ${t.text} autorizado manualmente para cotización.`)}function St(){const o=document.getElementById("quote_client_id");o&&(o.value="");const e=document.getElementById("quoteClientRiskAlert");e&&(e.style.display="none"),window.quoteClientRiskDismissed=!1}async function It(o){if(!confirm(`¿El cliente ha declinado o rechazado esta cotización?

Se marcará como DECLINADA en el sistema. Esto no genera proyectos ni afectará la caja.`))return;const e=prompt("Indica opcionalmente el motivo del rechazo (ej: Precio fuera de presupuesto, Plazo de entrega, Desistimiento del cliente):","")||"";try{const t=`${v}/quotations/${o}/decline`+(e?`?reason=${encodeURIComponent(e)}`:""),i=await x(t,{method:"POST"});if(!i.ok){const l=await i.json().catch(()=>({}));throw new Error(l.detail||"Error al declinar cotización.")}const a=await i.json();typeof showNotification=="function"?showNotification(a.message||"Cotización marcada como DECLINADA.","info"):typeof alert=="function"&&alert(a.message||"Cotización marcada como DECLINADA."),typeof loadQuotations=="function"&&await loadQuotations()}catch(t){console.error("Error al declinar presupuesto:",t),alert(t.message||"No se pudo registrar la declinación.")}}async function Bt(o){if(confirm("¿Deseas reactivar esta cotización y devolverla al estado BORRADOR para volver a editarla o renegociarla?"))try{const e=await x(`${v}/quotations/${o}/reopen`,{method:"POST"});if(!e.ok){const i=await e.json().catch(()=>({}));throw new Error(i.detail||"Error al reabrir cotización.")}const t=await e.json();typeof showNotification=="function"?showNotification(t.message||"Cotización reactivada como Borrador.","success"):typeof alert=="function"&&alert(t.message||"Cotización reactivada como Borrador."),typeof loadQuotations=="function"&&await loadQuotations()}catch(e){console.error("Error al reabrir presupuesto:",e),alert(e.message||"No se pudo reabrir la cotización.")}}typeof window<"u"&&(window.openNewQuotationModal=ft,window.onTaxTypeChanged=gt,window.addQuotationRow=ne,window.removeQuotationRow=wt,window.onServiceSelected=yt,window.recalcQuotationTotals=T,window.onQuotationCurrencyChanged=Re,window.editQuotation=_t,window.submitCreateQuotation=bt,window.cancelQuotationConversion=vt,window.convertQuoteToProject=xt,window.declineQuotation=It,window.reopenQuotation=Bt,window.checkQuoteClientCreditRisk=Ue,window.onQuoteClientChanged=ht,window.confirmQuoteClientRisk=Et,window.cancelQuoteClientRisk=St);var $t=window.API_BASE||window.location.origin+"/api/v1";window.allClients=window.allClients||[];window.allServices=window.allServices||[];window.allProjects=window.allProjects||[];window.allCategories=window.allCategories||[];window.allMaterials=window.allMaterials||[];var Ct=window.EXCHANGE_RATE=window.EXCHANGE_RATE||850;window.BCV_DATA=window.BCV_DATA||{rate:850,source:"BCV Oficial"};window.authToken=window.authToken||localStorage.getItem("dalor_token")||null;const At=["Fabricación Metalmecánica","Montaje e Instalación en Sitio","Mantenimiento Industrial & Paradas","Soldadura Especializada & Pailería","Mecanizado & Torno","Arenado y Pintura Industrial","Obras Civiles & Eléctricas Asociadas"];typeof window<"u"&&(window.OFFICIAL_DALOR_APU_CATEGORIES=At);function Tt(o,e={}){var t=sessionStorage.getItem("dalor_token")||localStorage.getItem("dalor_token")||window.authToken||"",i=Object.assign({},e.headers||{});return t&&(i.Authorization="Bearer "+t),e.body&&!(e.body instanceof FormData)&&!i["Content-Type"]&&(i["Content-Type"]="application/json"),e.body instanceof FormData&&delete i["Content-Type"],window.fetch(o,Object.assign({},e,{headers:i}))}async function Pt(o){try{const e=await Tt(`${$t}/quotations/${o}`);if(!e.ok)throw new Error("No se pudo cargar la cotización.");const t=await e.json(),i=t.exchange_rate||Ct||800,a=(t.currency||"USD").toUpperCase();let l="$",n="USD",r="",d="",u="P. Unit ($)",f="Total ($)";if(a==="USD"){l="$",n="USD",u="P. Unit ($ USD)",f="Total ($ USD)";const w=`$${t.subtotal_usd.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`,_=t.tax_usd===0?"EXENTO (0%)":`$${t.tax_usd.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`,g=`$${t.total_usd.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`;d=`

                <div style="display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 4px;">

                    <span style="color: #475569;">Subtotal:</span>

                    <span style="font-weight: 700; color: #1e293b;">${w}</span>

                </div>

                <div style="display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 6px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">

                    <span style="color: #475569;">IVA (${t.tax_percent}%):</span>

                    <span style="font-weight: 700; color: ${t.tax_usd===0?"#10b981":"#d97706"};">${_}</span>

                </div>

                <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 900; color: #002B49;">

                    <span>TOTAL USD:</span>

                    <span style="color: #0072B8;">${g}</span>

                </div>

            `,r=""}else if(a==="VES"){l="Bs.",n="VES",u="P. Unit (Bs.)",f="Total (Bs.)";const w=t.subtotal_usd*i,_=t.tax_usd*i,g=t.total_usd*i,b=`Bs. ${w.toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2})}`,ce=_===0?"EXENTO (0%)":`Bs. ${_.toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2})}`,ue=`Bs. ${g.toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2})}`;d=`

                <div style="display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 4px;">

                    <span style="color: #475569;">Subtotal:</span>

                    <span style="font-weight: 700; color: #1e293b;">${b}</span>

                </div>

                <div style="display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 6px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">

                    <span style="color: #475569;">IVA (${t.tax_percent}%):</span>

                    <span style="font-weight: 700; color: ${_===0?"#10b981":"#d97706"};">${ce}</span>

                </div>

                <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 900; color: #002B49;">

                    <span>TOTAL BS:</span>

                    <span style="color: #0072B8;">${ue}</span>

                </div>

            `,r=""}else{l="â‚¬",n="EUR",u="P. Unit (â‚¬ EUR)",f="Total (â‚¬ EUR)";const w=`â‚¬ ${t.subtotal_usd.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})}`,_=t.tax_usd===0?"EXENTO (0%)":`â‚¬ ${t.tax_usd.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})}`,g=`â‚¬ ${t.total_usd.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})}`;d=`

                <div style="display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 4px;">

                    <span style="color: #475569;">Subtotal:</span>

                    <span style="font-weight: 700; color: #1e293b;">${w}</span>

                </div>

                <div style="display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 6px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">

                    <span style="color: #475569;">IVA (${t.tax_percent}%):</span>

                    <span style="font-weight: 700; color: ${t.tax_usd===0?"#10b981":"#d97706"};">${_}</span>

                </div>

                <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 900; color: #002B49;">

                    <span>TOTAL EUR:</span>

                    <span style="color: #0072B8;">${g}</span>

                </div>

            `,r=""}let c=[];(t.coletilla_divisas===!0||t.terms_currency_usd_only===!0)&&c.push("<b>Condición de Pago:</b> Solo pagadero en divisas (USD)."),(t.coletilla_modalidad===!0||t.terms_check_payment_mode===!0)&&c.push("<b>Modalidad de Pago:</b> Consultar modalidad de pago."),t.coletilla_bolivares===!0&&c.push("<b>Pago en Bolívares (Bs.):</b> En caso de realizar el pago en Bolívares, se calculará a la tasa oficial del Banco Central de Venezuela (BCV) correspondiente a la fecha valor del pago efectivo.");let m="";t.notes&&t.notes.trim()&&(m=`
                <div style="background: #ffffff; border: 1.5px solid #cbd5e1; border-left: 4px solid #0072B8; border-radius: 6px; padding: 10px 14px; margin-bottom: 12px; font-size: 11px; color: #1e293b; line-height: 1.45; page-break-inside: avoid;">
                    <div style="font-weight: 800; color: #002B49; margin-bottom: 4px; text-transform: uppercase; font-size: 10.5px;">
                        <i class="fa-solid fa-clipboard-list" style="color: #0072B8;"></i> Notas & Observaciones Comerciales del Presupuesto:
                    </div>
                    <p style="margin: 0; white-space: pre-wrap;">${t.notes.trim()}</p>
                </div>
            `);let s="";c.length>0&&(s=`
                <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-left: 4px solid #F5B800; padding: 8px 12px; border-radius: 6px; margin-bottom: 12px; font-size: 10.5px; color: #334155; line-height: 1.45; page-break-inside: avoid;">
                    ${c.map(w=>`<p style="margin: 3px 0;">• ${w}</p>`).join("")}
                </div>
            `);const p=(t.items||[]).map((w,_)=>{let g=`$${w.unit_price_usd.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`,b=`$${w.total_usd.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`;return a==="VES"?(g=`Bs. ${(w.unit_price_usd*i).toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2})}`,b=`Bs. ${(w.total_usd*i).toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2})}`):a==="EUR"&&(g=`â‚¬ ${w.unit_price_usd.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})}`,b=`â‚¬ ${w.total_usd.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})}`),`

            <tr style="page-break-inside: avoid;">

                <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1; padding: 6px 4px; font-size: 11px;">${_+1}</td>

                <td style="text-align: center; color: #0284c7; font-weight: 800; border: 1px solid #cbd5e1; padding: 6px 4px; font-size: 11px;">${w.item_code||"SER-"+(_+1)}</td>

                <td style="border: 1px solid #cbd5e1; padding: 6px 8px; font-weight: 600; font-size: 11px; line-height: 1.35;">${w.description}</td>

                <td style="text-align: center; border: 1px solid #cbd5e1; padding: 6px 4px; font-size: 11px;">${w.unit_measure||"Global"}</td>

                <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1; padding: 6px 4px; font-size: 11px;">${w.quantity}</td>

                <td style="text-align: right; border: 1px solid #cbd5e1; padding: 6px 8px; font-size: 11px;">${g}</td>

                <td style="text-align: right; font-weight: bold; border: 1px solid #cbd5e1; padding: 6px 8px; font-size: 11px; color: #002B49;">${b}</td>

            </tr>`}).join(""),y=`

            <!-- Membrete DALOR -->

            <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #F5B800; padding-bottom: 10px; margin-bottom: 10px;">

                <div style="display: flex; align-items: center; gap: 12px;">

                    <img src="logo_dalor.jpg" alt="DALOR" style="height: 48px; display: block; border-radius: 4px;">

                    <div>

                        <h1 style="font-size: 17px; font-weight: 900; color: #002B49; margin: 0; letter-spacing: 0.3px;">METALMECÁNICA DALOR, C.A.</h1>

                        <p style="font-size: 10.5px; color: #475569; margin: 2px 0 0 0; font-weight: 600;">RIF: <b>J-31601195-0</b> &bull; Mantenimiento Predictivo, Proyectos Industriales & Metalmecánica</p>

                        <p style="font-size: 10px; color: #64748b; margin: 1px 0 0 0;">Av. Cámara de las Industrias, Galpón 10, Z.I. El Tigre, Guacara, Edo. Carabobo &bull; Telf: +58 0412-2407079 / 0424-4131782</p>

                    </div>

                </div>

                <div style="text-align: right;">

                    <span style="background: #002B49; color: #F5B800; padding: 4px 10px; border-radius: 6px; font-weight: 900; font-size: 13px; letter-spacing: 0.5px; display: inline-block;">${t.quote_number}</span>

                    <p style="font-size: 10.5px; color: #475569; margin: 4px 0 0 0;">Fecha: <b>${t.created_at?t.created_at.includes("-")?(w=>`${w[2]}/${w[1]}/${w[0]}`)(t.created_at.substring(0,10).split("-")):new Date(t.created_at).toLocaleDateString("es-VE"):"-"}</b></p>

                    <p style="font-size: 10.5px; color: #475569; margin: 2px 0 0 0;">Validez: <b>${t.validity_days||15} Días</b></p>

                </div>

            </div>



            <!-- Ficha de Datos: Cliente, Obra y Condiciones -->

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 12px; border-radius: 6px;">

                <div>

                    <span style="font-size: 9.5px; font-weight: 800; color: #64748b; text-transform: uppercase;">Datos del Cliente:</span>

                    <p style="font-size: 12.5px; font-weight: 800; color: #002B49; margin: 2px 0 0 0;">${t.client&&t.client.name||"Cliente General"}</p>

                    <p style="font-size: 10.5px; color: #334155; margin: 2px 0 0 0;">RIF: <b>${t.client&&t.client.rif||"-"}</b></p>

                    <p style="font-size: 10.5px; color: #475569; margin: 2px 0 0 0;">Contacto: ${t.client&&t.client.contact_name||"-"} | Tel: ${t.client&&t.client.contact_phone||"-"}</p>

                </div>

                <div>

                    <span style="font-size: 9.5px; font-weight: 800; color: #64748b; text-transform: uppercase;">Proyecto & Condiciones:</span>

                    <p style="font-size: 12.5px; font-weight: 800; color: #002B49; margin: 2px 0 0 0;">${t.project_title}</p>

                    <p style="font-size: 10.5px; color: #334155; margin: 2px 0 0 0;">Lugar de Ejecución: <b>${t.location||"Sede Central"}</b></p>

                    <p style="font-size: 10.5px; color: #0284c7; margin: 2px 0 0 0;">Tiempo de Ejecución: <b>${t.execution_time||"15 días hábiles a partir del anticipo"}</b></p>

                    <p style="font-size: 10px; color: #64748b; margin: 2px 0 0 0;">Moneda de Emisión: <b>${a==="USD"?"Dólares Americanos (USD $)":a==="VES"?"Bolívares (VES Bs.)":"Euros (EUR â‚¬)"}</b></p>

                </div>

            </div>



            <!-- Tabla de Partidas / APU -->

            <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 11px;">

                <thead>

                    <tr style="background: #002B49; color: white;">

                        <th style="width: 25px; padding: 6px 4px; border: 1px solid #002B49; font-size: 10.5px; text-align: center;">#</th>

                        <th style="width: 75px; padding: 6px 4px; border: 1px solid #002B49; font-size: 10.5px; text-align: center;">Código</th>

                        <th style="padding: 6px 8px; border: 1px solid #002B49; font-size: 10.5px; text-align: left;">Descripción del Servicio / Partida APU</th>

                        <th style="width: 55px; padding: 6px 4px; border: 1px solid #002B49; font-size: 10.5px; text-align: center;">Unidad</th>

                        <th style="width: 45px; padding: 6px 4px; border: 1px solid #002B49; font-size: 10.5px; text-align: center;">Cant.</th>

                        <th style="width: 95px; padding: 6px 8px; border: 1px solid #002B49; font-size: 10.5px; text-align: right;">${u}</th>

                        <th style="width: 105px; padding: 6px 8px; border: 1px solid #002B49; font-size: 10.5px; text-align: right;">${f}</th>

                    </tr>

                </thead>

                <tbody>

                    ${p}

                </tbody>

            </table>



            <!-- Bloque de Totales -->

            <div style="display: flex; justify-content: flex-end; margin-bottom: 16px; page-break-inside: avoid;">

                <div style="width: 310px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 14px;">

                    ${d}

                </div>

            </div>



            <!-- Notas y Coletillas Comerciales (Punto 4 y 5) -->
            ${m}
            ${s}

            <!-- Coletilla de Condiciones Cambiarias -->
            ${r}



            <!-- Firmas de Aprobación Formal -->

            <div style="margin-top: 25px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; text-align: center; page-break-inside: avoid;">

                <div>

                    <div style="border-bottom: 1px solid #1e293b; margin-bottom: 5px;"></div>

                    <p style="font-size: 10.5px; font-weight: 800; margin: 0; color: #002B49;">Por Metalmecánica Dalor C.A.</p>

                    <p style="font-size: 9.5px; color: #64748b; margin: 0;">Gerencia de Proyectos / Estimación</p>

                </div>

                <div>

                    <div style="border-bottom: 1px solid #1e293b; margin-bottom: 5px;"></div>

                    <p style="font-size: 10.5px; font-weight: 800; margin: 0; color: #002B49;">Aceptado y Conforme por el Cliente</p>

                    <p style="font-size: 9.5px; color: #64748b; margin: 0;">Firma y Sello de Aprobación</p>

                </div>

            </div>

        `;document.getElementById("modalPrintPreviewContent").innerHTML=y,document.getElementById("previewModalTitle").textContent=`Presupuesto ${t.quote_number} | ${t.client&&t.client.name||"Cliente"}`,document.getElementById("modalPrintPreview").classList.remove("hidden")}catch(e){alert("Error al visualizar cotización: "+e.message)}}function Dt(){var t;const o=document.getElementById("modalPrintPreviewContent"),e=((t=document.getElementById("previewModalTitle"))==null?void 0:t.textContent)||"Presupuesto DALOR";typeof window.printElementHtml=="function"&&o?window.printElementHtml(o,e):window.print()}typeof window<"u"&&(window.printQuotation=Pt,window.triggerPrintFromModal=Dt);var F=window.API_BASE||window.location.origin+"/api/v1";window.allClients=window.allClients||[];var E=window.allServices=window.allServices||[];window.allProjects=window.allProjects||[];window.allCategories=window.allCategories||[];window.allMaterials=window.allMaterials||[];window.EXCHANGE_RATE=window.EXCHANGE_RATE||850;window.BCV_DATA=window.BCV_DATA||{rate:850,source:"BCV Oficial"};window.authToken=window.authToken||localStorage.getItem("dalor_token")||null;const He=["Fabricación Metalmecánica","Montaje e Instalación en Sitio","Mantenimiento Industrial & Paradas","Soldadura Especializada & Pailería","Mecanizado & Torno","Arenado y Pintura Industrial","Obras Civiles & Eléctricas Asociadas"];typeof window<"u"&&(window.OFFICIAL_DALOR_APU_CATEGORIES=He);function j(o,e={}){var t=sessionStorage.getItem("dalor_token")||localStorage.getItem("dalor_token")||window.authToken||"",i=Object.assign({},e.headers||{});return t&&(i.Authorization="Bearer "+t),e.body&&!(e.body instanceof FormData)&&!i["Content-Type"]&&(i["Content-Type"]="application/json"),e.body instanceof FormData&&delete i["Content-Type"],window.fetch(o,Object.assign({},e,{headers:i}))}let L=[],O=1,Ve=10,M="",we="";function Lt(o){O=o,R();const e=document.getElementById("servicesTableBody");e&&e.scrollIntoView({behavior:"smooth",block:"nearest"})}function qt(o){Ve=parseInt(o)||10,O=1,R()}function Ft(o){M=(o||"").toLowerCase().trim(),he()}function jt(o){we=(o||"").trim(),he()}function he(){L=(E||[]).filter(o=>{const e=!M||o.name&&o.name.toLowerCase().includes(M)||o.code&&o.code.toLowerCase().includes(M)||o.unit_measure&&o.unit_measure.toLowerCase().includes(M),t=!we||o.category===we;return e&&t}),O=1,R()}function R(){const o=document.getElementById("servicesTableBody");if(!o)return;const e=L;if(e.length===0){o.innerHTML=`<tr><td colspan="8" style="text-align: center; padding: 25px; color: #64748b; font-weight: 500;">
            <i class="fa-solid fa-folder-open" style="font-size: 24px; color: #94a3b8; margin-bottom: 8px; display: block;"></i>
            No se encontraron partidas que coincidan con los filtros.
        </td></tr>`;const n=document.getElementById("servicesPaginationContainer");n&&(n.innerHTML="");return}const t=typeof window.renderPaginationControls=="function"?window.renderPaginationControls:typeof q=="function"?q:()=>({startIndex:0,endIndex:e.length}),{startIndex:i,endIndex:a}=t({containerId:"servicesPaginationContainer",totalItems:e.length,currentPage:O,pageSize:Ve,onPageChange:"goToServicesPage",onPageSizeChange:"changeServicesPageSize",itemLabel:"partida(s)",pageSizeOptions:[10,25,50,100]}),l=e.slice(i,a);o.innerHTML=l.map(n=>{const r=(n.unit_price_usd||0)-(n.base_cost_usd||0);return`
        <tr>
            <td style="font-weight: 800; color: var(--dalor-blue);">${n.code}</td>
            <td style="font-weight: 600; color: var(--dalor-navy);">${n.name}</td>
            <td><span style="font-size: 11px; background: #e0f2fe; color: #0369a1; padding: 3px 8px; border-radius: 6px; font-weight: 700;">${n.category}</span></td>
            <td>${n.unit_measure}</td>
            <td>$${Number(n.base_cost_usd||0).toFixed(2)}</td>
            <td style="font-weight: 800; color: var(--dalor-navy);">$${Number(n.unit_price_usd||0).toFixed(2)}</td>
            <td style="color: #059669; font-weight: 700;">+$${r.toFixed(2)}</td>
            <td style="text-align: center; white-space: nowrap;">
                <button onclick="openEditServiceModal(${n.id})" class="btn-secondary" style="padding: 4px 8px; color: var(--dalor-blue); margin-right: 4px;" title="Editar Partida">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button onclick="deleteService(${n.id})" class="btn-secondary" style="padding: 4px 8px; color: #ef4444;" title="Inactivar Partida">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        </tr>`}).join("")}async function de(){const o=document.getElementById("servicesTableBody");o&&(o.innerHTML='<tr><td colspan="8" style="text-align: center; padding: 20px; color: #94a3b8;"><i class="fa-solid fa-spinner fa-spin"></i> Cargando partidas...</td></tr>');try{const e=await j(`${F}/services/`);if(!e.ok)throw new Error("Error HTTP "+e.status);const t=await e.json();E=Array.isArray(t)?t:[],L=E,O=1,R()}catch{o&&(o.innerHTML='<tr><td colspan="8" style="text-align: center; color: #e11d48;">Error al cargar servicios.</td></tr>')}}function Ee(){try{return JSON.parse(localStorage.getItem("dalor_custom_apu_categories")||"[]")}catch{return[]}}function Se(){try{return JSON.parse(localStorage.getItem("dalor_custom_apu_units")||"[]")}catch{return[]}}function z(o){if(!o||typeof o!="string")return;const e=o.trim();if(!(!e||e==="__NEW__"))try{const t=Ee();t.includes(e)||(t.push(e),localStorage.setItem("dalor_custom_apu_categories",JSON.stringify(t)))}catch{}}function N(o){if(!o||typeof o!="string")return;const e=o.trim();if(!(!e||e==="__NEW__"))try{const t=Se();t.includes(e)||(t.push(e),localStorage.setItem("dalor_custom_apu_units",JSON.stringify(t)))}catch{}}function Qe(){const o=new Set(He);return Ee().forEach(e=>e&&o.add(e.trim())),(window.allServices||E||[]).forEach(e=>{e.category&&typeof e.category=="string"&&e.category.trim()&&e.category!=="__NEW__"&&o.add(e.category.trim())}),Array.from(o)}function Ge(){const o=["Kilogramo (kg)","Tonelada (ton)","Metro (m)","Metro Cuadrado (m²)","Metro Cúbico (m³)","Pieza (und)","Global (gl)","Hora-Hombre (hh)","Día (dia)","Pulgada-Diámetro (pulg-diam)","Litro (L)","Galón (gal)"],e=new Set(o);return Se().forEach(t=>t&&e.add(t.trim())),(window.allServices||E||[]).forEach(t=>{t.unit_measure&&typeof t.unit_measure=="string"&&t.unit_measure.trim()&&t.unit_measure!=="__NEW__"&&e.add(t.unit_measure.trim())}),Array.from(e)}function U(){const o=Qe(),e=Ge(),t=o.map(u=>`<option value="${u}">${u}</option>`).join("")+'<option value="__NEW__" style="color: #0284c7; font-weight: 800;">âž• Escribir Nueva Categoría...</option>',i=e.map(u=>`<option value="${u}">${u}</option>`).join("")+'<option value="__NEW__" style="color: #0284c7; font-weight: 800;">âž• Escribir Nueva Unidad...</option>',a=document.getElementById("srv_category");if(a){const u=a.value;a.innerHTML=t,u&&u!=="__NEW__"&&o.includes(u)?a.value=u:o.length>0&&u!=="__NEW__"&&(a.value=o[0])}const l=document.getElementById("srv_unit");if(l){const u=l.value;l.innerHTML=i,u&&u!=="__NEW__"&&e.includes(u)?l.value=u:e.length>0&&u!=="__NEW__"&&(l.value=e[0])}const n=document.getElementById("edit_srv_category");if(n){const u=n.value;n.innerHTML=t,u&&u!=="__NEW__"&&o.includes(u)&&(n.value=u)}const r=document.getElementById("edit_srv_unit");if(r){const u=r.value;r.innerHTML=i,u&&u!=="__NEW__"&&e.includes(u)&&(r.value=u)}const d=document.getElementById("serviceCategoryFilter");if(d){const u=d.value;d.innerHTML='<option value="">Todas las Categorías</option>'+o.map(f=>`<option value="${f}">${f}</option>`).join(""),u&&o.includes(u)&&(d.value=u)}}function kt(o){const e=document.getElementById("srv_new_category");e&&(o==="__NEW__"?(e.classList.remove("hidden"),e.focus()):(e.classList.add("hidden"),e.value=""))}function Mt(o){const e=document.getElementById("srv_new_unit");e&&(o==="__NEW__"?(e.classList.remove("hidden"),e.focus()):(e.classList.add("hidden"),e.value=""))}function zt(o){const e=document.getElementById("edit_srv_new_category");e&&(o==="__NEW__"?(e.classList.remove("hidden"),e.focus()):(e.classList.add("hidden"),e.value=""))}function Nt(o){const e=document.getElementById("edit_srv_new_unit");e&&(o==="__NEW__"?(e.classList.remove("hidden"),e.focus()):(e.classList.add("hidden"),e.value=""))}async function Ot(){const o=document.getElementById("serviceForm");o&&o.reset();const e=document.getElementById("srv_new_category");e&&(e.value="",e.classList.add("hidden"));const t=document.getElementById("srv_new_unit");t&&(t.value="",t.classList.add("hidden"));const i=document.getElementById("srv_code");i&&(i.value="Generando correlativo...",i.setAttribute("readonly","true"),i.style.backgroundColor="#f1f5f9",i.style.cursor="not-allowed",i.style.fontWeight="700");const a=document.getElementById("newSrvMarginBadge");a&&(a.innerHTML="");const l=document.getElementById("btnSubmitCreateService");l&&(l.disabled=!1,l.title="",l.innerHTML='<i class="fa-solid fa-floppy-disk"></i> Guardar Partida'),U(),_e("modalService");try{const n=await j(`${F}/services/next-code`);if(n.ok){const r=await n.json();i&&r&&r.next_code&&(i.value=r.next_code)}else if(i){const r=(E?E.length:0)+1;i.value=`APU-${String(r).padStart(3,"0")}`}}catch(n){console.warn("No se pudo obtener correlativo de APU:",n),i&&i.value.includes("Generando")&&(i.value="APU-001")}}async function Rt(o){var r,d,u,f,c,m,s,p,y,w;o&&o.preventDefault&&o.preventDefault();let e=(r=document.getElementById("srv_category"))==null?void 0:r.value;if(e==="__NEW__"){const _=(((d=document.getElementById("srv_new_category"))==null?void 0:d.value)||"").trim();if(!_){alert("Por favor escribe el nombre de la nueva categoría."),(u=document.getElementById("srv_new_category"))==null||u.focus();return}e=_,z(e)}let t=(f=document.getElementById("srv_unit"))==null?void 0:f.value;if(t==="__NEW__"){const _=(((c=document.getElementById("srv_new_unit"))==null?void 0:c.value)||"").trim();if(!_){alert("Por favor escribe la unidad de medida (ej: Kg, Ton, Galón, etc.)."),(m=document.getElementById("srv_new_unit"))==null||m.focus();return}t=_,N(t)}const i=parseFloat(String(((s=document.getElementById("srv_cost"))==null?void 0:s.value)||"").replace(",","."))||0,a=parseFloat(String(((p=document.getElementById("srv_price"))==null?void 0:p.value)||"").replace(",","."))||0,l={code:document.getElementById("srv_code").value.trim(),name:document.getElementById("srv_name").value.trim(),category:e,unit_measure:t,base_cost_usd:i,unit_price_usd:a};if(!l.name){alert("El nombre de la partida es obligatorio."),(y=document.getElementById("srv_name"))==null||y.focus();return}if(a<i){const _=(a-i).toFixed(2);alert(`⛔ OPERACIÓN DENEGADA | MARGEN NEGATIVO

El Precio de Venta ($${a.toFixed(2)}) no puede ser menor al Costo Base ($${i.toFixed(2)}).

Pérdida calculada: -$${Math.abs(_)} USD.

Por favor ajusta el precio para garantizar la rentabilidad.`),(w=document.getElementById("srv_price"))==null||w.focus();return}const n=document.getElementById("btnSubmitCreateService")||document.querySelector('#serviceForm button[type="submit"]');n&&(n.disabled=!0,n.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Guardando...');try{const _=await j(`${F}/services/`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(l)});if(_.ok){const g=await _.json();ie("modalService"),typeof showToastNotification=="function"?showToastNotification(`Partida ${g.code} registrada exitosamente`,"success"):typeof showToast=="function"?showToast(`Partida ${g.code} registrada exitosamente`,"success"):alert(`Partida ${g.code} registrada exitosamente.`),z(g.category||e),N(g.unit_measure||t),await se(),await de(),U()}else{const g=await _.json().catch(()=>({}));alert("Error al registrar partida: "+(g.detail||"Respuesta inválida del servidor"))}}catch(_){console.error("Error al guardar servicio:",_),alert("Error de conexión al guardar servicio.")}finally{n&&(n.disabled=!1,n.innerHTML='<i class="fa-solid fa-floppy-disk"></i> Guardar Partida')}}async function Ut(o){let e=window.allServices&&window.allServices.length>0?window.allServices:E||[];(!e||e.length===0)&&(e=typeof L<"u"&&L.length>0?L:[]);let t=e.find(r=>r&&(r.id===o||String(r.id)===String(o)));if(!t)try{const r=await j(`${F}/services/`);if(r.ok){const d=await r.json();window.allServices=Array.isArray(d)?d:[],E=window.allServices,t=E.find(u=>u&&(u.id===o||String(u.id)===String(o)))}}catch{}if(!t){alert("Partida no encontrada en el catálogo.");return}U();const i=document.getElementById("edit_srv_new_category");i&&(i.value="",i.classList.add("hidden"));const a=document.getElementById("edit_srv_new_unit");a&&(a.value="",a.classList.add("hidden")),document.getElementById("edit_srv_id").value=t.id,document.getElementById("edit_srv_code").value=t.code,document.getElementById("edit_srv_name").value=t.name;const l=document.getElementById("edit_srv_category");if(l){if(t.category&&!Array.from(l.options).some(r=>r.value===t.category)){const r=document.createElement("option");r.value=t.category,r.textContent=t.category,l.insertBefore(r,l.lastElementChild)}l.value=t.category}const n=document.getElementById("edit_srv_unit");if(n){if(t.unit_measure&&!Array.from(n.options).some(r=>r.value===t.unit_measure)){const r=document.createElement("option");r.value=t.unit_measure,r.textContent=t.unit_measure,n.insertBefore(r,n.lastElementChild)}n.value=t.unit_measure}document.getElementById("edit_srv_cost").value=t.base_cost_usd,document.getElementById("edit_srv_price").value=t.unit_price_usd,We(),_e("modalEditService")}async function Ht(o){var d,u,f,c,m,s,p,y,w,_;o&&o.preventDefault&&o.preventDefault();const e=document.getElementById("edit_srv_id").value;let t=(d=document.getElementById("edit_srv_category"))==null?void 0:d.value;if(t==="__NEW__"){const g=(((u=document.getElementById("edit_srv_new_category"))==null?void 0:u.value)||"").trim();if(!g){alert("Por favor escribe el nombre de la nueva categoría."),(f=document.getElementById("edit_srv_new_category"))==null||f.focus();return}t=g,z(t)}let i=(c=document.getElementById("edit_srv_unit"))==null?void 0:c.value;if(i==="__NEW__"){const g=(((m=document.getElementById("edit_srv_new_unit"))==null?void 0:m.value)||"").trim();if(!g){alert("Por favor escribe la unidad de medida."),(s=document.getElementById("edit_srv_new_unit"))==null||s.focus();return}i=g,N(i)}const a=parseFloat(String(((p=document.getElementById("edit_srv_cost"))==null?void 0:p.value)||"").replace(",","."))||0,l=parseFloat(String(((y=document.getElementById("edit_srv_price"))==null?void 0:y.value)||"").replace(",","."))||0,n={name:document.getElementById("edit_srv_name").value.trim(),category:t,unit_measure:i,base_cost_usd:a,unit_price_usd:l};if(!n.name){alert("El nombre de la partida es obligatorio."),(w=document.getElementById("edit_srv_name"))==null||w.focus();return}if(l<a){const g=(l-a).toFixed(2);alert(`⛔ OPERACIÓN DENEGADA | MARGEN NEGATIVO

El Precio de Venta ($${l.toFixed(2)}) no puede ser menor al Costo Base ($${a.toFixed(2)}).

Pérdida calculada: -$${Math.abs(g)} USD.

Por favor ajusta el precio para garantizar la rentabilidad.`),(_=document.getElementById("edit_srv_price"))==null||_.focus();return}const r=document.querySelector('#editServiceForm button[type="submit"]');r&&(r.disabled=!0,r.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Guardando...');try{const g=await j(`${F}/services/${e}`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)});if(g.ok)ie("modalEditService"),typeof showToastNotification=="function"?showToastNotification("Partida actualizada exitosamente","success"):typeof showToast=="function"?showToast("Partida actualizada exitosamente","success"):alert("Partida actualizada exitosamente."),z(n.category),N(n.unit_measure),await se(),await de(),U();else{const b=await g.json().catch(()=>({}));alert("Error al actualizar partida: "+(b.detail||"Respuesta inválida del servidor"))}}catch(g){console.error("Error al actualizar servicio:",g),alert("Error de conexión al actualizar servicio.")}finally{r&&(r.disabled=!1,r.innerHTML='<i class="fa-solid fa-floppy-disk"></i> Guardar Cambios')}}async function Vt(o){if(confirm("¿Deseas eliminar permanentemente esta partida de servicio del catálogo?"))try{(await j(`${F}/services/${o}?permanent=true`,{method:"DELETE"})).ok?(await se(),de()):alert("Error al eliminar partida.")}catch{alert("Error de conexión al eliminar servicio.")}}function We(){const o=document.getElementById("edit_srv_cost"),e=document.getElementById("edit_srv_price"),t=parseFloat(o==null?void 0:o.value)||0,i=parseFloat(e==null?void 0:e.value)||0,a=document.getElementById("editSrvMarginBadge"),l=document.querySelector('#editServiceForm button[type="submit"]');if(!(o!=null&&o.value)&&!(e!=null&&e.value)){a&&(a.innerHTML=""),l&&(l.disabled=!1,l.title="");return}if(!(e!=null&&e.value)||String(e.value).trim()===""){a&&(a.innerHTML=t>0?'<span style="color:#64748b;font-size:11px;">Indique el precio de venta para evaluar rentabilidad.</span>':""),l&&(l.disabled=!1,l.title="");return}const n=i-t,r=t>0?(n/t*100).toFixed(1):"N/A";i<t?(a&&(a.innerHTML=`<span style="color:#e11d48;background:#fff1f2;padding:4px 10px;border-radius:6px;border:1px solid #fecdd3;display:inline-block;">❌ ERROR: Precio ($${i.toFixed(2)}) menor al costo ($${t.toFixed(2)}) — Pérdida: -$${Math.abs(n).toFixed(2)} (${Math.abs(r)}%)</span>`),l&&(l.disabled=!0,l.title="No se puede guardar una partida con precio menor al costo")):n===0?(a&&(a.innerHTML='<span style="color:#b45309;background:#fffbeb;padding:4px 10px;border-radius:6px;border:1px solid #fde68a;display:inline-block;">⚠️ Margen Cero: Precio igual al costo base, sin ganancia</span>'),l&&(l.disabled=!1,l.title="")):(a&&(a.innerHTML=`<span style="color:#059669;background:#ecfdf5;padding:4px 10px;border-radius:6px;border:1px solid #a7f3d0;display:inline-block;">✅ Margen Válido: Ganancia +$${n.toFixed(2)} (+${r}% sobre costo)</span>`),l&&(l.disabled=!1,l.title=""))}function Qt(){const o=document.getElementById("srv_cost"),e=document.getElementById("srv_price"),t=parseFloat(o==null?void 0:o.value)||0,i=parseFloat(e==null?void 0:e.value)||0,a=document.getElementById("newSrvMarginBadge"),l=document.getElementById("btnSubmitCreateService")||document.querySelector('#serviceForm button[type="submit"]');if(!(o!=null&&o.value)&&!(e!=null&&e.value)){a&&(a.innerHTML=""),l&&(l.disabled=!1,l.title="");return}if(!(e!=null&&e.value)||String(e.value).trim()===""){a&&(a.innerHTML=t>0?'<span style="color:#64748b;font-size:11px;">Indique el precio de venta para evaluar rentabilidad.</span>':""),l&&(l.disabled=!1,l.title="");return}const n=i-t,r=t>0?(n/t*100).toFixed(1):"N/A";i<t?(a&&(a.innerHTML=`<span style="color:#e11d48;background:#fff1f2;padding:4px 10px;border-radius:6px;border:1px solid #fecdd3;display:inline-block;">❌ ERROR: Precio ($${i.toFixed(2)}) menor al costo ($${t.toFixed(2)}) — Pérdida: -$${Math.abs(n).toFixed(2)} (${Math.abs(r)}%)</span>`),l&&(l.disabled=!0,l.title="No se puede guardar una partida con precio menor al costo")):n===0?(a&&(a.innerHTML='<span style="color:#b45309;background:#fffbeb;padding:4px 10px;border-radius:6px;border:1px solid #fde68a;display:inline-block;">⚠️ Margen Cero: Precio igual al costo base, sin ganancia</span>'),l&&(l.disabled=!1,l.title="")):(a&&(a.innerHTML=`<span style="color:#059669;background:#ecfdf5;padding:4px 10px;border-radius:6px;border:1px solid #a7f3d0;display:inline-block;">✅ Margen Válido: Ganancia +$${n.toFixed(2)} (+${r}% sobre costo)</span>`),l&&(l.disabled=!1,l.title=""))}window.calcEditServiceMargin=We;window.calcNewServiceMargin=Qt;typeof window<"u"&&(window.goToServicesPage=Lt,window.changeServicesPageSize=qt,window.onServiceSearchInput=Ft,window.onServiceCategoryFilterChange=jt,window.filterAndPaginateServices=he,window.renderServicesPaginated=R,window.loadServices=de,window.getCustomCategories=Ee,window.getCustomUnits=Se,window.registerCustomCategory=z,window.registerCustomUnit=N,window.getAllServiceCategories=Qe,window.getAllServiceUnits=Ge,window.populateServiceCategoriesAndUnits=U,window.onServiceCategoryChanged=kt,window.onServiceUnitChanged=Mt,window.onEditServiceCategoryChanged=zt,window.onEditServiceUnitChanged=Nt,window.openNewServiceModal=Ot,window.submitCreateService=Rt,window.openEditServiceModal=Ut,window.submitEditService=Ht,window.deleteService=Vt);
