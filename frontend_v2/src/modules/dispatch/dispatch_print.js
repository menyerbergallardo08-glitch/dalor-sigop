/**
 * DALOR SIGO-P | Módulo: DISPATCH_PRINT.JS
 * Generador e impresión oficial de Guías de Despacho DALOR (Formato SENIAT & Control Interno).
 */

var API_BASE = window.API_BASE || (window.location.origin + "/api/v1");

function authFetch(url, options = {}) {
    var _t = sessionStorage.getItem('dalor_token') || localStorage.getItem('dalor_token') || '';
    var _h = Object.assign({}, options.headers || {});
    if (_t) _h['Authorization'] = 'Bearer ' + _t;
    return window.fetch(url, Object.assign({}, options, { headers: _h }));
}

// ==============================================================================
// GUÍA OFICIAL IMPRIMIBLE (DOCUMENTO DALOR CON RIF J-31601195-0)
// ==============================================================================
export async function printOfficialDispatchGuide(guideId) {
    const isMobile = typeof window.isMobileOrStandalonePrintEnv === 'function' && window.isMobileOrStandalonePrintEnv();
    let printWindow = null;
    if (!isMobile) {
        // Abrir pestaña de forma síncrona con el clic del usuario para evitar bloqueo de pop-ups
        printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Cargando Guía DALOR...</title></head><body style="font-family:sans-serif;padding:30px;color:#475569;">Cargando documento oficial...</body></html>');
        }
    }

    try {
        const res = await authFetch(`${API_BASE}/dispatch/${guideId}`);
        if (!res.ok) throw new Error('No se pudo cargar la información de la guía.');
        const g = await res.json();

        const isInternal = (
            g.guide_type === 'control_interno' ||
            (g.guide_number && g.guide_number.startsWith('GCI-'))
        );
        const isFreeform = !!g.is_freeform;
        const clientName = g.recipient_name || g.client_name || (isFreeform ? 'Destinatario Libre' : 'Cliente DALOR');
        const motiveDisplay = isFreeform ? (g.transfer_reason || 'Traslado Libre') : (`${g.project_code || 'PRJ'} - ${g.project_name || 'Servicio de Taller'}`);

        let itemsHtml = (g.items && g.items.length > 0) ? g.items.map((it, idx) => `
            <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
                <td style="padding: 7px 6px; text-align: center; font-weight: 800; color: #475569;">${idx + 1}</td>
                <td style="padding: 7px 6px; font-weight: 700; color: #0f172a; word-break: break-word;">${it.description}</td>
                <td style="padding: 7px 6px; text-align: right; font-weight: 800; color: #002B49;">${it.quantity}</td>
                <td style="padding: 7px 6px; text-align: center;"><span style="background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 600;">${it.unit || 'UND'}</span></td>
                <td style="padding: 7px 6px; color: #334155;">${it.condition_status || (isInternal ? 'Operativo / En Custodia' : 'Listo para Montaje')}</td>
                <td style="padding: 7px 6px; text-align: right; color: #64748b;">${it.approx_weight_kg ? it.approx_weight_kg.toFixed(2) + ' Kg' : '-'}</td>
            </tr>
        `).join('') : `<tr><td colspan="6" style="padding: 14px; text-align: center; color: #64748b;">Sin renglones especificados</td></tr>`;

        const docTitle = isInternal
            ? `Vale de Control Interno ${g.guide_number} - DALOR`
            : `Guía Oficial de Traslado ${g.guide_number} - DALOR`;

        const guideTypeLabel = isInternal
            ? 'VALE DE CONTROL INTERNO'
            : 'GUÍA OFICIAL DE TRASLADO Y NOTA DE ENTREGA';

        const directionLabel = isInternal
            ? ''
            : (isFreeform ? '📦 DESPACHO LIBRE / TRASLADO EXTERNO' : '🏗️ DESPACHO A OBRA FORÁNEA');

        const infoCardsHtml = isInternal ? `
            <div>
                <span style="font-size: 10px; text-transform: uppercase; font-weight: 800; color: #64748b; display: block;">Obra / Destino:</span>
                <strong style="font-size: 13px; color: #002B49;">${g.project_name ? `[${g.project_code || 'PRJ'}] ${g.project_name}` : (g.destination_plant || 'Sede Central')}</strong>
                <p style="margin: 3px 0 0; color: #475569;"><b>Ubicación:</b> Sede Central</p>
                <p style="margin: 2px 0 0; color: #0284c7;"><b>Motivo:</b> ${g.transfer_reason || 'Entrega interna de insumos de pañol'}</p>
            </div>
            <div>
                <span style="font-size: 10px; text-transform: uppercase; font-weight: 800; color: #64748b; display: block;">Datos de Emisión & Custodia:</span>
                <p style="margin: 2px 0 0; color: #1e293b;"><b>Fecha de Entrega:</b> ${g.dispatch_date || new Date().toLocaleDateString('es-VE')}</p>
                <p style="margin: 2px 0 0; color: #1e293b;"><b>Despachado por:</b> ${g.delivered_by_staff || g.dispatcher_name || 'Custodio de Almacén Dalor'}</p>
                <p style="margin: 2px 0 0; color: #059669; font-weight: 700;"><b>Recibido por:</b> ${g.received_by_staff || 'Personal de Taller / Responsable de Trabajo'}</p>
            </div>
        ` : `
            <div>
                <span style="font-size: 10px; text-transform: uppercase; font-weight: 800; color: #64748b; display: block;">Destinatario / Contraparte:</span>
                <strong style="font-size: 13px; color: #002B49;">${clientName}</strong>
                <p style="margin: 3px 0 0; color: #475569;"><b>Planta / Destino:</b> ${g.destination_plant || 'Recepción en Sitio'}</p>
                <p style="margin: 2px 0 0; color: #475569;"><b>Dirección:</b> ${g.destination_address || 'Sin dirección especificada'}</p>
                <p style="margin: 2px 0 0; color: #0284c7;"><b>Obra / Motivo:</b> ${motiveDisplay}</p>
            </div>
            <div>
                <span style="font-size: 10px; text-transform: uppercase; font-weight: 800; color: #64748b; display: block;">Transporte & Conductor Asignado:</span>
                <p style="margin: 2px 0 0; color: #1e293b;"><b>Fecha de Despacho:</b> ${g.dispatch_date || new Date().toLocaleDateString('es-VE')}</p>
                <p style="margin: 2px 0 0; color: #1e293b;"><b>Modalidad:</b> ${g.transport_type === 'propio_dalor' ? 'Flota Propia DALOR' : (g.transport_type === 'flete_tercerizado' ? 'Flete Tercerizado / Externo' : 'Retiro por Cliente')}</p>
                <p style="margin: 2px 0 0; color: #002B49; font-weight: 700;"><b>Chofer:</b> ${g.driver_name || 'Conductor Autorizado'} ${g.driver_id_doc ? '(C.I. ' + g.driver_id_doc + ')' : ''}</p>
                <p style="margin: 2px 0 0; color: #64748b;"><b>Vehículo / Placa:</b> <b style="text-transform: uppercase; color: #1e293b;">${g.vehicle_plate || 'S/P'}</b> ${g.vehicle_model ? '(' + g.vehicle_model + ')' : ''}</p>
            </div>
        `;

        const signaturesHtml = isInternal ? `
            <!-- CAJAS DE FIRMA: SOLO 2 PARA CONTROL INTERNO -->
            <div class="dp-sig-grid dp-sig-2" style="margin-top: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 32px; text-align: center; font-size: 10px;">
                <div style="border-top: 1.5px solid #002B49; padding-top: 8px;">
                    <strong style="color: #002B49; font-size: 11px; display: block;">Entregado por (Almacén Central)</strong>
                    <span style="color: #334155; font-weight: 700; display: block; margin-top: 3px;">${g.delivered_by_staff || g.dispatcher_name || 'Custodio de Almacén Dalor'}</span>
                    <span style="color: #64748b; font-size: 9px;">Custodia y Despacho DALOR</span>
                </div>
                <div style="border-top: 1.5px solid #002B49; padding-top: 8px;">
                    <strong style="color: #002B49; font-size: 11px; display: block;">Recibido Conforme</strong>
                    <span style="color: #334155; font-weight: 700; display: block; margin-top: 3px;">${g.received_by_staff || 'Personal de Taller / Responsable'}</span>
                    <span style="color: #64748b; font-size: 9px;">Nombre, C.I., Firma y Fecha</span>
                </div>
            </div>
        ` : `
            <!-- CAJAS DE FIRMA: 3 PARA OBRA FORÁNEA -->
            <div class="dp-sig-grid dp-sig-3" style="margin-top: 30px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; text-align: center; font-size: 10px;">
                <div style="border-top: 1.5px solid #002B49; padding-top: 6px;">
                    <strong style="color: #002B49; display: block;">Despachado por DALOR</strong>
                    <span style="color: #334155; font-weight: 700; display: block; margin-top: 2px;">${g.delivered_by_staff || g.dispatcher_name || 'Almacén Central'}</span>
                    <span style="color: #64748b; font-size: 9px;">Custodia y Despacho DALOR</span>
                </div>
                <div style="border-top: 1.5px solid #002B49; padding-top: 6px;">
                    <strong style="color: #002B49; display: block;">Transportado por / Chofer</strong>
                    <span style="color: #334155; font-weight: 700; display: block; margin-top: 2px;">${g.driver_name || 'Chofer Asignado'}</span>
                    <span style="color: #64748b; font-size: 9px;">${g.driver_id_doc ? 'C.I. ' + g.driver_id_doc + ' &bull; ' : ''}Firma</span>
                </div>
                <div style="border-top: 1.5px solid #002B49; padding-top: 6px;">
                    <strong style="color: #002B49; display: block;">Recibido Conforme (Receptor)</strong>
                    <span style="color: #334155; font-weight: 700; display: block; margin-top: 2px;">${g.received_by_staff || g.received_by_client_name || 'Receptor en Sitio'}</span>
                    <span style="color: #64748b; font-size: 9px;">Nombre, C.I., Firma y Sello</span>
                </div>
            </div>
        `;

        const footerNote = isInternal
            ? '<b>VALIDEZ Y CONTROL INTERNO:</b> El presente <b>Vale de Control Interno</b> certifica la entrega de insumos, herramientas y materiales de pañol para la ejecución de trabajos dentro de las instalaciones de Metalmecánica DALOR C.A. Respaldo administrativo de inventario &bull; RIF J-31601195-0.'
            : '<b>VALIDEZ Y CONTROL SENIAT:</b> La presente <b>Guía Oficial de Traslado y Nota de Entrega</b> ampara el transporte de bienes, piezas fabricadas/reparadas, maquinaria y materiales industriales propiedad de o encomendados a Metalmecánica Dalor, C.A. conforme a las providencias administrativas del SENIAT y normativas de tránsito terrestre &bull; RIF J-31601195-0.';

        const responsiveSheetStyles = `
            <style>
                .dispatch-print-sheet {
                    background: white;
                    padding: 22px;
                    border-radius: 8px;
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    color: #1e293b;
                    max-width: 820px;
                    width: 100%;
                    box-sizing: border-box;
                    margin: 0 auto;
                    line-height: 1.4;
                    position: relative;
                }
                .dp-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; border-bottom: 3px solid #F5B800; padding-bottom: 12px; margin-bottom: 14px; }
                .dp-header-brand { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1; }
                .dp-header-badge { text-align: right; flex-shrink: 0; }
                .dp-info-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 14px; margin-bottom: 14px; background: #f8fafc; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; font-size: 11px; }
                .dp-table-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; margin-bottom: 16px; }
                .dispatch-print-block { break-inside: avoid; page-break-inside: avoid; }
                .watermark-anulada {
                    position: absolute; top: 45%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg);
                    font-size: 72px; font-weight: 900; color: rgba(220, 38, 38, 0.22);
                    border: 8px solid rgba(220, 38, 38, 0.22); padding: 10px 32px; border-radius: 12px;
                    letter-spacing: 10px; pointer-events: none; z-index: 1000; text-transform: uppercase; white-space: nowrap;
                }
                @media screen and (max-width: 640px) {
                    .dispatch-print-sheet { padding: 12px !important; border-radius: 6px; }
                    .dp-header { flex-direction: column !important; align-items: stretch !important; }
                    .dp-header-badge { text-align: left !important; }
                    .dp-info-grid { grid-template-columns: 1fr !important; gap: 10px !important; }
                    .dp-sig-grid { grid-template-columns: 1fr !important; gap: 22px !important; margin-top: 22px !important; }
                    .watermark-anulada { font-size: 40px; letter-spacing: 4px; padding: 6px 18px; }
                }
                @media print {
                    .dispatch-print-sheet {
                        box-shadow: none !important; border-radius: 0 !important;
                        padding: 0 !important; max-width: 100% !important; overflow: visible !important;
                    }
                    .dp-header { flex-direction: row !important; }
                    .dp-header-badge { text-align: right !important; }
                    .dp-info-grid { grid-template-columns: 1.2fr 1fr !important; }
                    .dp-table-wrap { overflow: visible !important; }
                    .dp-sig-2 { grid-template-columns: 1fr 1fr !important; }
                    .dp-sig-3 { grid-template-columns: 1fr 1fr 1fr !important; }
                    .no-print { display: none !important; }
                }
            </style>
        `;

        const guideSheetHtml = `
            ${responsiveSheetStyles}
            <div class="dispatch-print-sheet">
                ${(g.status === 'anulada' || g.status === 'cancelada') ? `
                    <div class="watermark-anulada">ANULADA</div>
                    <div style="background: #fef2f2; border: 2px solid #ef4444; border-radius: 8px; padding: 12px 16px; margin-bottom: 14px; color: #991b1b;">
                        <div style="font-size: 14px; font-weight: 900; display: flex; align-items: center; gap: 8px;">
                            ⚠️ DOCUMENTO OFICIALMENTE ANULADO
                        </div>
                        <div style="font-size: 11px; margin-top: 4px;">
                            <b>Fecha de Anulación:</b> ${g.cancelled_at || '-'} &bull; <b>Anulada por:</b> ${g.cancelled_by || 'Dirección / Auditoría'}
                        </div>
                        <div style="font-size: 11px; margin-top: 2px;">
                            <b>Motivo Registrado:</b> ${g.cancellation_reason || 'Sin motivo especificado'}
                        </div>
                    </div>
                ` : ''}
                <!-- ENCABEZADO OFICIAL DALOR -->
                <div class="dp-header">
                    <div class="dp-header-brand">
                        <img src="/logo_dalor.jpg" alt="DALOR" style="height: 48px; max-width: 125px; object-fit: contain; flex-shrink: 0;" onerror="this.style.display='none'">
                        <div style="min-width: 0;">
                            <h2 style="margin: 0; font-size: 17px; font-weight: 900; color: #002B49; letter-spacing: -0.4px; text-transform: uppercase;">Metalmecánica Dalor, C.A.</h2>
                            <p style="margin: 2px 0 0; font-size: 10.5px; color: #0284c7; font-weight: 700;">RIF: J-31601195-0 &bull; Av. Cámara de las Industrias, Galpón 10, Zona Industrial El Tigre, Guacara, Edo. Carabobo</p>
                            <p style="margin: 1px 0 0; font-size: 9.5px; color: #64748b;">Fabricación, Metalmecánica, Montajes Industriales, Equipos & Obras &bull; Telf: +58 0412-2407079</p>
                        </div>
                    </div>
                    <div class="dp-header-badge">
                        <div style="background: #002B49; color: white; padding: 6px 14px; border-radius: 6px; font-size: 13px; font-weight: 900; display: inline-block; border-left: 4px solid #F5B800;">
                            ${g.guide_number}
                        </div>
                        <p style="margin: 4px 0 0; font-size: 11px; font-weight: 800; color: #0284c7;">${guideTypeLabel}</p>
                        ${directionLabel ? `
                        <span style="display: inline-block; background: #e0f2fe; color: #0369a1; font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 4px; margin-top: 3px;">
                            ${directionLabel}
                        </span>` : ''}
                    </div>
                </div>

                <!-- DATOS DE ENTREGA Y DESTINATARIO -->
                <div class="dp-info-grid">
                    ${infoCardsHtml}
                </div>

                <!-- TABLA DE RENGLONES -->
                <div class="dp-table-wrap">
                    <table style="width: 100%; border-collapse: collapse; border: 1px solid #cbd5e1; min-width: 520px;">
                        <thead>
                            <tr style="background: #002B49; color: white; font-size: 10px; text-transform: uppercase;">
                                <th style="padding: 7px 5px; width: 28px; text-align: center;">#</th>
                                <th style="padding: 7px 6px; text-align: left;">Descripción del Recurso / Activo / Material</th>
                                <th style="padding: 7px 5px; width: 48px; text-align: right;">Cant</th>
                                <th style="padding: 7px 5px; width: 52px; text-align: center;">Unidad</th>
                                <th style="padding: 7px 6px; width: 125px; text-align: left;">Condición / Estado</th>
                                <th style="padding: 7px 5px; width: 68px; text-align: right;">Peso</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsHtml}
                        </tbody>
                    </table>
                </div>

                <!-- OBSERVACIONES, FIRMAS Y COLETILLA (SIN PARTIR ENTRE PÁGINAS) -->
                <div class="dispatch-print-block">
                    <div style="background: #fffbeb; border: 1px solid #fde68a; padding: 8px 12px; border-radius: 6px; font-size: 10.5px; color: #92400e; margin-bottom: 14px;">
                        <b>Observaciones & Precintos:</b> ${g.notes || (isInternal ? 'Equipos verificados e inventariados para custodia interna en sede.' : 'Carga verificada y apta para despacho a obra.')} &bull; <b>Control de Calidad:</b> ${g.quality_inspector || 'DALOR C.A.'}
                    </div>

                    ${(!isInternal && (g.status === 'entregada' || g.status === 'entregado_conforme')) ? `
                        <div style="background: #ecfdf5; border: 1.5px solid #86efac; border-radius: 6px; padding: 8px 12px; margin-bottom: 14px; font-size: 11px; color: #065f46;">
                            <i class="fa-solid fa-circle-check"></i> <b>Constancia de Recepción Conforme:</b> Recibido por <b>${g.received_by_client_name || 'Cliente'}</b> (C.I: ${g.received_by_client_id_doc || 'S/D'}) en fecha <b>${g.reception_date || '-'}</b>.
                        </div>
                    ` : ''}

                    ${signaturesHtml}

                    <div style="margin-top: 20px; border-top: 1px dashed #cbd5e1; padding-top: 6px; font-size: 9px; color: #64748b; text-align: justify; line-height: 1.3;">
                        ${footerNote}
                    </div>
                </div>
            </div>
        `;

        // 📱 En móvil / Safari iOS / Android / PWA (o si el navegador bloqueó el pop-up),
        // mostramos la guía en el modal integrado (100% responsive e imprimible sin pop-ups).
        if (isMobile || !printWindow) {
            if (typeof window.openMobileSafePrintModal === 'function') {
                window.openMobileSafePrintModal(guideSheetHtml, docTitle, { skipHeaderBanner: true });
                return;
            }
            alert('Por favor habilita las ventanas emergentes (pop-ups) para imprimir el documento.');
            return;
        }

        printWindow.document.open();
        printWindow.document.write(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>${docTitle}</title>
                <style>
                    body { margin: 0; padding: 16px; background: #f8fafc; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    table { page-break-inside: auto; }
                    thead { display: table-header-group; }
                    tfoot { display: table-footer-group; }
                    tr { break-inside: avoid; page-break-inside: avoid; }
                    @media print {
                        body { background: #fff; padding: 0; }
                        @page { margin: 10mm; }
                        .no-print { display: none !important; }
                    }
                </style>
            </head>
            <body>
                <div class="no-print" style="text-align: right; margin-bottom: 12px; max-width: 820px; margin-left: auto; margin-right: auto;">
                    <button onclick="window.print()" style="background: #002B49; color: white; border: none; padding: 8px 18px; font-weight: 800; border-radius: 6px; cursor: pointer; font-size: 12px; display: inline-flex; align-items: center; gap: 6px;">
                        🖨️ Imprimir Guía / Guardar PDF
                    </button>
                </div>
                ${guideSheetHtml}
            </body>
            </html>
        `);
        printWindow.document.close();
    } catch (err) {
        if (printWindow && !printWindow.closed) printWindow.close();
        console.error('Error imprimiendo documento de despacho:', err);
        alert('Error: ' + err.message);
    }
}

if (typeof window !== 'undefined') {
    window.printOfficialDispatchGuide = printOfficialDispatchGuide;
}
