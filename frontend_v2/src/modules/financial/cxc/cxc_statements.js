/**
 * DALOR SIGO-P | Módulo: CXC_STATEMENTS.JS
 * Estados de Cuenta de Clientes, Castigo de Deuda (Bad Debt), Exportación Excel y Reemplazo Fiscal
 */

var API_BASE = window.API_BASE || (window.location.origin + '/api/v1');

function authFetch(url, options = {}) {
    var _t = sessionStorage.getItem('dalor_token') || localStorage.getItem('dalor_token') || window.authToken || '';
    var _h = Object.assign({}, options.headers || {});
    if (_t) _h['Authorization'] = 'Bearer ' + _t;
    if (options.body && !(options.body instanceof FormData) && !_h['Content-Type']) {
        _h['Content-Type'] = 'application/json';
    }
    if (options.body instanceof FormData) {
        delete _h['Content-Type'];
    }
    return window.fetch(url, Object.assign({}, options, { headers: _h }));
}

function openBadDebtModal(recId, invoiceNum, balanceUsd) {

    document.getElementById("bad_debt_cxc_id").value = recId;

    document.getElementById("bad_debt_invoice_title").innerText = `Factura [${invoiceNum}] &bull; Saldo a Castigar: $${parseFloat(balanceUsd).toFixed(2)}`;

    document.getElementById("badDebtForm").reset();

    openModal("modalBadDebt");

}

async function submitBadDebtWriteOff(event) {

    event.preventDefault();

    const cxcId = document.getElementById("bad_debt_cxc_id").value;

    const reason = document.getElementById("bad_debt_reason").value;

    const notes = document.getElementById("bad_debt_notes").value.trim();

    if (!confirm(`¿Confirmas que deseas declarar este saldo como INCOBRABLE / Castigo de Cartera?\n\nEsta acción retirará el saldo vivo de tesorería y lo registrará formalmente como pérdida operativa.`)) {

        return;

    }

    try {

        const res = await authFetch(`${API_BASE}/financial/cxc/${cxcId}/write-off`, {

            method: "POST",

            headers: { "Content-Type": "application/json" },

            body: JSON.stringify({ reason: reason, notes: notes })

        });

        if (!res.ok) {

            const err = await res.json();

            throw new Error(err.detail || "Error al castigar deuda");

        }

        const data = await res.json();

        closeModal("modalBadDebt");

        await loadReceivablesList();

        if (typeof showToastNotification === 'function') {

            showToastNotification(`🛑 Factura [${data.invoice_number}] declarada como Incobrable. Saldo castigado.`, 'success');

        } else {

            alert(`🛑 Factura [${data.invoice_number}] declarada como Incobrable por $${data.bad_debt_amount_usd.toFixed(2)}.`);

        }

    } catch(err) {

        alert("Error al castigar saldo: " + err.message);

    }

}

// Helper para despachar materiales directamente desde la ficha de proyecto

async function exportCxcExcel() {

    try {

        const res = await authFetch(`${API_BASE}/financial/reports/cxc/excel`);

        if (!res.ok) throw new Error("Error al generar Excel de CxC");

        const blob = await res.blob();

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;

        a.download = `DALOR_Cuentas_Por_Cobrar_${new Date().toISOString().slice(0, 10)}.xlsx`;

        document.body.appendChild(a);

        a.click();

        a.remove();

        window.URL.revokeObjectURL(url);

    } catch (e) {

        alert("Error al descargar Excel de CxC: " + e.message);

    }

}

let _statementData = null;
let _statementSelectedIdx = new Set();
let _statementDocMode = 'statement'; // 'statement' | 'finiquito'

function _fmtUsd(val) {
    return Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function toggleStatementInvoice(idx, isChecked) {
    if (!_statementData) return;
    if (isChecked) _statementSelectedIdx.add(idx);
    else _statementSelectedIdx.delete(idx);
    renderClientAccountStatementPreview();
}

function selectAllStatementInvoices(mode) {
    if (!_statementData) return;
    const invoices = _statementData.invoices || [];
    _statementSelectedIdx = new Set();
    invoices.forEach((inv, idx) => {
        if (mode === 'all') {
            _statementSelectedIdx.add(idx);
        } else if (mode === 'paid' && Number(inv.balance_usd || 0) <= 0.05) {
            _statementSelectedIdx.add(idx);
        } else if (mode === 'pending' && Number(inv.balance_usd || 0) > 0.05) {
            _statementSelectedIdx.add(idx);
        }
    });
    if (mode === 'paid') {
        _statementDocMode = 'finiquito';
    } else if (mode === 'all') {
        _statementDocMode = 'statement';
    }
    renderClientAccountStatementPreview();
}

function setStatementDocMode(mode) {
    _statementDocMode = mode === 'finiquito' ? 'finiquito' : 'statement';
    renderClientAccountStatementPreview();
}

function renderClientAccountStatementPreview() {
    if (!_statementData) return;
    const data = _statementData;
    const comp = data.company || {};
    const cli = data.client || {};
    const allInvoices = data.invoices || [];
    const allPayments = data.payments || [];

    const isFullSelection = _statementSelectedIdx.size === allInvoices.length;
    const selectedInvoices = allInvoices.filter((_, idx) => _statementSelectedIdx.has(idx));
    const selectedInvNumbers = new Set(selectedInvoices.map(inv => inv.invoice_number).filter(Boolean));

    const filteredPayments = isFullSelection
        ? allPayments
        : allPayments.filter(p => p.invoice_number && selectedInvNumbers.has(p.invoice_number));

    const tot = isFullSelection
        ? (data.totals || {})
        : {
            total_billed_usd: selectedInvoices.reduce((s, inv) => s + Number(inv.amount_usd || 0), 0),
            total_paid_usd: selectedInvoices.reduce((s, inv) => s + Number(inv.paid_amount_usd || 0), 0),
            total_pending_usd: selectedInvoices.reduce((s, inv) => s + Number(inv.balance_usd || 0), 0),
            aging: selectedInvoices.reduce((acc, inv) => {
                const bal = Number(inv.balance_usd || 0);
                if (bal <= 0.05) return acc;
                const d = Number(inv.days_overdue || 0);
                if (d <= 0) acc.current_usd += bal;
                else if (d <= 30) acc.days_1_30_usd += bal;
                else if (d <= 60) acc.days_31_60_usd += bal;
                else acc.days_61_plus_usd += bal;
                return acc;
            }, { current_usd: 0, days_1_30_usd: 0, days_31_60_usd: 0, days_61_plus_usd: 0 })
        };

    const aging = tot.aging || {};
    const isFiniquito = _statementDocMode === 'finiquito';
    const isSolvente = Number(tot.total_pending_usd || 0) <= 0.05 && selectedInvoices.length > 0;

    // En pantalla mostramos todas las facturas con checkbox para poder marcar/desmarcar;
    // las no seleccionadas llevan clase 'no-print' para desaparecer al imprimir/PDF.
    let invRows = allInvoices.map((inv, idx) => {
        const isChecked = _statementSelectedIdx.has(idx);
        const rowClass = isChecked ? '' : 'no-print';
        const rowOpacity = isChecked ? '1' : '0.42';
        const rowBg = isChecked ? '#ffffff' : '#f8fafc';
        return `
            <tr class="${rowClass}" style="border-bottom: 1px solid #e2e8f0; font-size: 10px; opacity: ${rowOpacity}; background: ${rowBg};">
                <td class="no-print" style="padding: 5px 4px; text-align: center;">
                    <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleStatementInvoice(${idx}, this.checked)" style="cursor: pointer; width: 14px; height: 14px; accent-color: #0284c7;" title="Incluir en el documento impreso">
                </td>
                <td style="padding: 5px 4px; font-weight: 800; color: #002B49; font-family: monospace; word-break: break-word;">${inv.invoice_number}</td>
                <td style="padding: 5px 4px; color: #475569;">${inv.issue_date}</td>
                <td style="padding: 5px 4px; color: ${inv.days_overdue > 0 ? '#dc2626' : '#475569'}; font-weight: ${inv.days_overdue > 0 ? '700' : '500'};">${inv.due_date}</td>
                <td style="padding: 5px 4px; font-weight: 600; word-break: break-word;">[${inv.project_code}] ${inv.concept}</td>
                <td style="padding: 5px 4px; text-align: right; font-weight: 700; color: #334155;">$${_fmtUsd(inv.amount_usd)}</td>
                <td style="padding: 5px 4px; text-align: right; font-weight: 700; color: #0284c7;">$${_fmtUsd(inv.paid_amount_usd)}</td>
                <td style="padding: 5px 4px; text-align: right; font-weight: 800; color: ${inv.balance_usd > 0.05 ? '#dc2626' : '#059669'};">$${_fmtUsd(inv.balance_usd)}</td>
                <td style="padding: 5px 4px; text-align: center;">
                    <span style="font-size: 9px; padding: 2px 4px; border-radius: 4px; font-weight: 800; display: inline-block; ${inv.days_overdue > 0 ? 'background: #fee2e2; color: #991b1b;' : (inv.balance_usd <= 0.05 ? 'background: #dcfce7; color: #166534;' : 'background: #e0f2fe; color: #0369a1;')}">
                        ${inv.days_overdue > 0 ? `Vencida (${inv.days_overdue}d)` : (inv.balance_usd <= 0.05 ? 'Solvente' : 'Corriente')}
                    </span>
                </td>
            </tr>
        `;
    }).join('');

    if (!invRows) {
        invRows = `<tr><td colspan="9" style="text-align: center; color: #94a3b8; padding: 14px;">No se registran documentos de cobro para este cliente.</td></tr>`;
    }

    let payRows = filteredPayments.map(p => `
        <tr style="border-bottom: 1px solid #e2e8f0; font-size: 10px;">
            <td style="padding: 5px 4px; font-weight: 800; color: #002B49; font-family: monospace; word-break: break-word;">${p.payment_number}</td>
            <td style="padding: 5px 4px; color: #475569;">${p.date}</td>
            <td style="padding: 5px 4px; font-weight: 700; word-break: break-word;">${p.invoice_number || '-'}</td>
            <td style="padding: 5px 4px; word-break: break-word;"><span style="font-size: 9px; background: #f1f5f9; padding: 2px 5px; border-radius: 4px; font-weight: 700;">${p.method}</span> Ref: ${p.reference}</td>
            <td style="padding: 5px 4px; text-align: right; font-weight: 800; color: #059669;">$${_fmtUsd(p.amount_usd)}</td>
        </tr>
    `).join('');

    if (!payRows) {
        payRows = `<tr><td colspan="5" style="text-align: center; color: #94a3b8; padding: 12px;">No se registran abonos o pagos bancarios para los documentos seleccionados.</td></tr>`;
    }

    const docBadgeTitle = isFiniquito
        ? 'COMPROBANTE DE FINIQUITO (NO FISCAL)'
        : 'ESTADO DE CUENTA CLIENTE';

    const controlToolbarHtml = `
        <div class="no-print" style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 14px; margin-bottom: 14px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px;">
                <span style="font-size: 11px; font-weight: 800; color: #0f172a; margin-right: 4px;">
                    <i class="fa-solid fa-filter" style="color: #0284c7;"></i> Alcance (${_statementSelectedIdx.size}/${allInvoices.length}):
                </span>
                <button type="button" onclick="selectAllStatementInvoices('all')" class="btn-secondary" style="font-size: 11px; padding: 4px 8px; font-weight: 700; ${isFullSelection ? 'background: #dbeafe; border-color: #3b82f6; color: #1e40af;' : ''}">Completo (Todas)</button>
                <button type="button" onclick="selectAllStatementInvoices('paid')" class="btn-secondary" style="font-size: 11px; padding: 4px 8px; font-weight: 700; color: #065f46; border-color: #a7f3d0; background: #ecfdf5;">Solo Solventes</button>
                <button type="button" onclick="selectAllStatementInvoices('pending')" class="btn-secondary" style="font-size: 11px; padding: 4px 8px; font-weight: 700; color: #991b1b; border-color: #fecaca; background: #fef2f2;">Solo Pendientes</button>
                <button type="button" onclick="selectAllStatementInvoices('none')" class="btn-secondary" style="font-size: 11px; padding: 4px 8px; font-weight: 700;">Limpiar</button>
            </div>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
                <select onchange="setStatementDocMode(this.value)" style="font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 6px; border: 1px solid #94a3b8; background: white; color: #0f172a;">
                    <option value="statement" ${!isFiniquito ? 'selected' : ''}>📄 Modo: Estado de Cuenta</option>
                    <option value="finiquito" ${isFiniquito ? 'selected' : ''}>🧾 Modo: Comprobante de Finiquito (No Fiscal)</option>
                </select>
            </div>
        </div>
    `;

    // En modo Finiquito (pagos cancelados) se oculta automáticamente la Antigüedad de Deuda
    const agingSectionHtml = isFiniquito ? '' : `
        <!-- Antigüedad de la Deuda (Aging) -->
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 12px; margin-bottom: 14px; font-size: 10.5px;">
            <div style="font-weight: 800; color: #002B49; margin-bottom: 4px; text-transform: uppercase; font-size: 9.5px;">Antigüedad de Saldos por Vencer y Vencidos:</div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; text-align: center;">
                <div style="background: white; border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px;">Corriente: <b>$${_fmtUsd(aging.current_usd)}</b></div>
                <div style="background: white; border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px;">1 a 30 días: <b>$${_fmtUsd(aging.days_1_30_usd)}</b></div>
                <div style="background: white; border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px;">31 a 60 días: <b>$${_fmtUsd(aging.days_31_60_usd)}</b></div>
                <div style="background: white; border: 1px solid #fca5a5; border-radius: 4px; padding: 4px; color: #991b1b;">+60 días: <b>$${_fmtUsd(aging.days_61_plus_usd)}</b></div>
            </div>
        </div>
    `;

    const finiquitoBannerHtml = (isFiniquito && isSolvente) ? `
        <div style="background: #ecfdf5; border: 1.5px solid #10b981; border-radius: 6px; padding: 8px 12px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <span style="font-size: 10.5px; font-weight: 800; color: #065f46;">
                DOCUMENTO ADMINISTRATIVO NO FISCAL — RELACIÓN DE DOCUMENTOS CANCELADOS EN SU TOTALIDAD
            </span>
            <span style="background: #059669; color: white; font-size: 9.5px; font-weight: 900; padding: 3px 8px; border-radius: 4px; letter-spacing: 0.5px; white-space: nowrap;">
                FINIQUITADO / SOLVENTE
            </span>
        </div>
    ` : (isFiniquito ? `
        <div style="background: #eff6ff; border: 1px solid #93c5fd; border-radius: 6px; padding: 8px 12px; margin-bottom: 14px; font-size: 10.5px; font-weight: 800; color: #1e40af;">
            DOCUMENTO ADMINISTRATIVO NO FISCAL — RELACIÓN DE PAGOS Y DOCUMENTOS SELECCIONADOS
        </div>
    ` : '');

    const printHtml = `
        <style>
            .statement-print-sheet {
                font-family: Arial, sans-serif;
                color: #1e293b;
                width: 100%;
                max-width: 100%;
                box-sizing: border-box;
                margin: 0 auto;
                padding: 16px;
                border: 1px solid #cbd5e1;
                background: #ffffff;
            }
            .statement-print-sheet table {
                width: 100% !important;
                max-width: 100% !important;
                table-layout: fixed !important;
                border-collapse: collapse !important;
            }
            .statement-print-sheet th,
            .statement-print-sheet td {
                overflow-wrap: anywhere;
                word-break: break-word;
            }
            @media print {
                .statement-print-sheet {
                    border: none !important;
                    padding: 4px !important;
                    width: 100% !important;
                }
            }
        </style>
        ${controlToolbarHtml}
        <div class="statement-print-sheet">
            <!-- Header Corporativo -->
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; border-bottom: 3px solid #002B49; padding-bottom: 10px; margin-bottom: 14px;">
                <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1;">
                    <img src="logo_dalor.jpg" alt="DALOR" style="height: 46px; max-width: 120px; object-fit: contain; flex-shrink: 0;" onerror="this.style.display='none'">
                    <div style="min-width: 0;">
                        <h1 style="font-size: 16px; font-weight: 900; color: #002B49; margin: 0; text-transform: uppercase; letter-spacing: -0.3px;">${comp.name}</h1>
                        <p style="font-size: 10px; color: #0284c7; margin: 2px 0 0 0; font-weight: 800;">RIF: ${comp.rif} &bull; ${comp.address}</p>
                        <p style="font-size: 9.5px; color: #64748b; margin: 1px 0 0 0;">Tel: ${comp.phone} &bull; Email: ${comp.email}</p>
                    </div>
                </div>
                <div style="text-align: right; border: 2px solid #002B49; padding: 6px 10px; border-radius: 6px; background: #f8fafc; flex-shrink: 0;">
                    <div style="font-size: 9.5px; font-weight: 900; color: #002B49; text-transform: uppercase;">${docBadgeTitle}</div>
                    <div style="font-size: 12px; font-weight: 900; color: #0284c7;">AL: ${data.statement_date}</div>
                    <div style="font-size: 9.5px; color: #475569; font-weight: 700;">Moneda: Dólares ($ USD)</div>
                </div>
            </div>

            ${finiquitoBannerHtml}

            <!-- Ficha del Cliente -->
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; margin-bottom: 14px;">
                <div style="display: grid; grid-template-columns: 1.6fr 1fr; gap: 10px; font-size: 10.5px;">
                    <div style="min-width: 0;">
                        <div style="font-size: 13px; font-weight: 900; color: #002B49; margin-bottom: 3px;">${cli.name}</div>
                        <div><b>RIF:</b> ${cli.rif} &bull; <b>Contacto:</b> ${cli.contact_person}</div>
                        <div><b>Dirección:</b> ${cli.address}</div>
                    </div>
                    <div style="text-align: right; min-width: 0;">
                        <div><b>Teléfono:</b> ${cli.phone}</div>
                        <div><b>Correo:</b> ${cli.email}</div>
                    </div>
                </div>
            </div>

            <!-- Resumen Financiero -->
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 14px;">
                <div style="background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px; text-align: center;">
                    <span style="font-size: 9.5px; font-weight: 800; color: #475569; text-transform: uppercase;">Total Facturado</span>
                    <div style="font-size: 13px; font-weight: 900; color: #1e293b; margin-top: 2px;">$${_fmtUsd(tot.total_billed_usd)}</div>
                </div>
                <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 6px; padding: 7px; text-align: center;">
                    <span style="font-size: 9.5px; font-weight: 800; color: #047857; text-transform: uppercase;">Total Cobrado / Abonos</span>
                    <div style="font-size: 13px; font-weight: 900; color: #059669; margin-top: 2px;">$${_fmtUsd(tot.total_paid_usd)}</div>
                </div>
                <div style="background: ${tot.total_pending_usd > 0.05 ? '#fef2f2' : '#f0fdf4'}; border: 1.5px solid ${tot.total_pending_usd > 0.05 ? '#fca5a5' : '#86efac'}; border-radius: 6px; padding: 7px; text-align: center;">
                    <span style="font-size: 9.5px; font-weight: 800; color: ${tot.total_pending_usd > 0.05 ? '#991b1b' : '#166534'}; text-transform: uppercase;">Saldo Deudor (USD)</span>
                    <div style="font-size: 14px; font-weight: 900; color: ${tot.total_pending_usd > 0.05 ? '#dc2626' : '#059669'}; margin-top: 2px;">$${_fmtUsd(tot.total_pending_usd)}</div>
                </div>
            </div>

            ${agingSectionHtml}

            <!-- Detalle de Facturas y Valuaciones -->
            <h3 style="font-size: 11px; font-weight: 900; color: #002B49; margin: 0 0 6px 0; text-transform: uppercase;">1. Facturas, Valuaciones y Notas de Cobro:</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 14px;">
                <thead style="background: #002B49; color: white; font-size: 9.5px;">
                    <tr>
                        <th class="no-print" style="padding: 5px 4px; text-align: center; width: 28px;">Sel.</th>
                        <th style="padding: 5px 4px; text-align: left; width: 13%;">N° Doc</th>
                        <th style="padding: 5px 4px; text-align: left; width: 10%;">Emisión</th>
                        <th style="padding: 5px 4px; text-align: left; width: 10%;">Vence</th>
                        <th style="padding: 5px 4px; text-align: left; width: 27%;">Imputación / Concepto</th>
                        <th style="padding: 5px 4px; text-align: right; width: 10%;">Total</th>
                        <th style="padding: 5px 4px; text-align: right; width: 10%;">Cobrado</th>
                        <th style="padding: 5px 4px; text-align: right; width: 10%;">Saldo</th>
                        <th style="padding: 5px 4px; text-align: center; width: 10%;">Condición</th>
                    </tr>
                </thead>
                <tbody>${invRows}</tbody>
            </table>

            <!-- Detalle de Abonos y Pagos Bancarios -->
            <h3 style="font-size: 11px; font-weight: 900; color: #002B49; margin: 0 0 6px 0; text-transform: uppercase;">2. Histórico de Pagos y Abonos Registrados:</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                <thead style="background: #f1f5f9; color: #1e293b; font-size: 9.5px; border-bottom: 2px solid #cbd5e1;">
                    <tr>
                        <th style="padding: 5px 4px; text-align: left; width: 16%;">N° Recibo</th>
                        <th style="padding: 5px 4px; text-align: left; width: 12%;">Fecha</th>
                        <th style="padding: 5px 4px; text-align: left; width: 18%;">Factura Aplicada</th>
                        <th style="padding: 5px 4px; text-align: left; width: 39%;">Forma de Pago & Referencia</th>
                        <th style="padding: 5px 4px; text-align: right; width: 15%;">Monto USD</th>
                    </tr>
                </thead>
                <tbody>${payRows}</tbody>
            </table>

            <!-- Firmas -->
            <div style="display: flex; justify-content: space-between; margin-top: 36px; padding-top: 8px;">
                <div style="text-align: center; width: 42%; border-top: 1px solid #94a3b8; padding-top: 6px; font-size: 10.5px;">
                    <b>Administración y Finanzas DALOR</b><br>Firma y Sello Oficial
                </div>
                <div style="text-align: center; width: 42%; border-top: 1px solid #94a3b8; padding-top: 6px; font-size: 10.5px;">
                    <b>${cli.name}</b><br>Recibido Conforme (Firma y Sello)
                </div>
            </div>
        </div>
    `;

    const container = document.getElementById("modalPrintPreviewContent");
    if (container) {
        container.innerHTML = printHtml;
        container.dataset.skipHeaderBanner = 'true';
        const titleEl = document.getElementById("previewModalTitle");
        if (titleEl) {
            titleEl.innerText = isFiniquito
                ? `Comprobante de Finiquito - ${cli.name}`
                : `Estado de Cuenta - ${cli.name}`;
        }
    }
}

async function printClientAccountStatement(clientId) {
    if (!clientId) {
        alert("Por favor seleccione un cliente para generar el estado de cuenta.");
        return;
    }

    try {
        const res = await authFetch(`${API_BASE}/financial/reports/client-statement/${clientId}`);
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.detail || "Error al obtener estado de cuenta");
        }

        const data = await res.json();
        _statementData = data;
        _statementDocMode = 'statement';
        _statementSelectedIdx = new Set((data.invoices || []).map((_, idx) => idx));

        renderClientAccountStatementPreview();

        if (typeof window.openModal === 'function') {
            window.openModal('modalPrintPreview');
        } else {
            document.getElementById('modalPrintPreview')?.classList.remove('hidden');
        }
    } catch (err) {
        alert("Error al generar Estado de Cuenta: " + err.message);
    }
}

async function openClientStatementSelectorModal() {
    let clients = window.allClients || [];
    if (!clients || clients.length === 0) {
        try {
            const res = await authFetch(`${API_BASE}/clients/`);
            if (res.ok) {
                clients = await res.json();
                if (typeof window !== 'undefined') window.allClients = clients;
            }
        } catch (e) {
            console.error("Error loading clients for statement:", e);
        }
    }

    const selectEl = document.getElementById("statement_selector_client_id");
    if (selectEl) {
        selectEl.innerHTML = '<option value="">-- Busque o Seleccione un Cliente --</option>' + 
            (clients || []).map(c => `<option value="${c.id}">${c.name} (${c.rif || 'S/R'})</option>`).join('');
    }

    if (typeof openModal === 'function') openModal("modalClientStatementSelector");
    else if (typeof window !== 'undefined' && typeof window.openModal === 'function') window.openModal("modalClientStatementSelector");
}

function confirmGenerateClientStatement() {
    const selectEl = document.getElementById("statement_selector_client_id");
    const cid = selectEl ? parseInt(selectEl.value) : null;
    if (!cid || isNaN(cid)) {
        alert("Por favor seleccione un cliente de la lista para continuar.");
        return;
    }
    if (typeof closeModal === 'function') closeModal("modalClientStatementSelector");
    else if (typeof window !== 'undefined' && typeof window.closeModal === 'function') window.closeModal("modalClientStatementSelector");

    printClientAccountStatement(cid);
}

function checkDirectorCorrelativeAccess() {

    try {

        const u = window.currentUser || (window.State && window.State.currentUser) || JSON.parse(localStorage.getItem('dalor_user') || 'null');

        if (!u) return false;

        const uname = (u.username || '').toLowerCase();

        const role = (u.role_name || u.role || '').toLowerCase();

        const isDirector = uname === 'director' || role.includes('director') || role.includes('gerencia') || role.includes('admin') || Boolean(u.is_superuser);

        const btn = document.getElementById('btnEmergencyInvoiceOverride');

        if (btn) {

            btn.style.display = isDirector ? 'inline-flex' : 'none';

        }

        return isDirector;

    } catch(e) {

        return false;

    }

}

async function openEmergencyInvoiceOverrideModal() {

    if (!checkDirectorCorrelativeAccess()) {

        alert("Acceso exclusivo para directores y administradores generales.");

        return;

    }

    try {

        const res = await authFetch(`${API_BASE}/financial/next-invoice-code?prefix=FAC`);

        if (res.ok) {

            const data = await res.json();

            const invInput = document.getElementById('override_next_invoice_code');

            const ctrlInput = document.getElementById('override_next_control_number');

            if (invInput) invInput.value = data.next_code || '';

            if (ctrlInput) ctrlInput.value = data.next_control || '';

        }

    } catch(e) {

        console.warn("Error consultando correlativo actual:", e);

    }

    const reasonEl = document.getElementById('override_correlative_reason');

    if (reasonEl) reasonEl.value = '';

    openModal('modalEmergencyInvoiceCorrelative');

}

async function submitEmergencyInvoiceOverride(event) {

    if (event && event.preventDefault) event.preventDefault();

    const nextInv = (document.getElementById('override_next_invoice_code')?.value || '').trim();

    const nextCtrl = (document.getElementById('override_next_control_number')?.value || '').trim();

    const reason = (document.getElementById('override_correlative_reason')?.value || '').trim();

    if (!nextInv) {

        alert("Debe indicar el próximo número de factura.");

        return;

    }

    if (!reason || reason.length < 5) {

        alert("Debe indicar un motivo justificativo detallado (mínimo 5 caracteres).");

        return;

    }

    if (!confirm(`⚠️ ¿Está seguro de ajustar el correlativo fiscal a FACTURA [${nextInv}] y CONTROL [${nextCtrl || 'Sin cambio'}]?\n\nEsta acción modificará la secuencia del Libro Fiscal de Ventas.`)) {

        return;

    }

    try {

        const res = await authFetch(`${API_BASE}/financial/override-correlative`, {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify({

                next_invoice_code: nextInv,

                next_control_number: nextCtrl || null,

                reason: reason

            })

        });

        const data = await res.json();

        closeModal('modalEmergencyInvoiceCorrelative');

        const cxcInv = document.getElementById('cxc_invoice_number');
        if (cxcInv && data.next_code) cxcInv.value = data.next_code;
        const cxcCtrl = document.getElementById('cxc_control_number');
        if (cxcCtrl && data.next_control) cxcCtrl.value = data.next_control;

        alert(`✅ Correlativo fiscal actualizado exitosamente por Dirección.\nPróxima Factura: ${data.next_code}\nPróximo Control: ${data.next_control}`);
    } catch(e) {
        alert("Error: " + e.message);
    }
}

// PUENTE GLOBAL WINDOW
if (typeof window !== 'undefined') {
    window.openBadDebtModal = openBadDebtModal;
    window.submitBadDebtWriteOff = submitBadDebtWriteOff;
    window.exportCxcExcel = exportCxcExcel;
    window.printClientAccountStatement = printClientAccountStatement;
    window.toggleStatementInvoice = toggleStatementInvoice;
    window.selectAllStatementInvoices = selectAllStatementInvoices;
    window.setStatementDocMode = setStatementDocMode;
    window.openClientStatementSelectorModal = openClientStatementSelectorModal;
    window.confirmGenerateClientStatement = confirmGenerateClientStatement;
    window.checkDirectorCorrelativeAccess = checkDirectorCorrelativeAccess;
    window.openEmergencyInvoiceOverrideModal = openEmergencyInvoiceOverrideModal;
    window.submitEmergencyInvoiceOverride = submitEmergencyInvoiceOverride;
}

export {
    openBadDebtModal,
    submitBadDebtWriteOff,
    exportCxcExcel,
    printClientAccountStatement,
    toggleStatementInvoice,
    selectAllStatementInvoices,
    setStatementDocMode,
    openClientStatementSelectorModal,
    confirmGenerateClientStatement,
    checkDirectorCorrelativeAccess,
    openEmergencyInvoiceOverrideModal,
    submitEmergencyInvoiceOverride
};
