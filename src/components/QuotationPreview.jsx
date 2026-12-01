import React from 'react';
import { useQuotation } from '../context/QuotationContext';
import companyDetails from '../data/companyDetails';
import { toFixed2 } from '../utils/numberFormat';
import RoomQuotationPreview from './RoomQuotationPreview';
import ToiletQuotationPreview from './ToiletQuotationPreview';

export default function QuotationPreview() {
  const {
    product, template, form, expiryDate, capacityDisplayText,
    amount, sub, gstAmt, tot, transportLine, craneLine,
  } = useQuotation();

  // Room / Toilet use their own Excel-based templates (run-formatted
  // description and notes). Tanks keep the layout below unchanged.
  if (product === 'Room') {
    return <RoomQuotationPreview />;
  }

  if (product === 'Toilet') {
    return <ToiletQuotationPreview />;
  }

  if (!template) return null;

  const notes = template.notes;

  return (
    <div id="quotationPdf" className="quotation-page">
      <div className="q-header-wrap">
        <img src={companyDetails.header} alt="Velan Concast" className="q-header" />
        {(product === 'Water Tank' || product === 'Septic Tank') && (
          <div className="q-header-email">velanconcast@gmail.com</div>
        )}
      </div>
      <h1 className="q-title">Quotation</h1>
      <div className="q-info">
        <div className="q-info-left">
          <div className="q-field"><span className="q-label">Bill to</span><span className="q-colon">:</span><span className="q-val">{form.billTo}</span></div>
          <div className="q-field"><span className="q-label">Ship to</span><span className="q-colon">:</span><span className="q-val">{form.shipTo}</span></div>
        </div>
        <div className="q-info-right">
          <div className="q-field"><span className="q-label">Quote No</span><span className="q-colon">:</span><span className="q-val">{form.quoteNo}</span></div>
          <div className="q-field"><span className="q-label">Quote Given By</span><span className="q-colon">:</span><span className="q-val">{form.quoteGivenBy}</span></div>
          <div className="q-field"><span className="q-label">Quote Date</span><span className="q-colon">:</span><span className="q-val">{form.quoteDate}</span></div>
          <div className="q-field"><span className="q-label">Expiry Date</span><span className="q-colon">:</span><span className="q-val">{expiryDate}</span></div>
          <div className="q-field"><span className="q-label">Customer Number</span><span className="q-colon">:</span><span className="q-val">{form.customerNumber}</span></div>
        </div>
      </div>

      <table className="q-table">
        <thead>
          <tr>
            <th>S.No</th>
            <th>Description of work</th>
            <th>Qty</th>
            <th>Rate</th>
            <th>Nos</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td className="q-desc">
              {String(template.generalDesc || '').split('\n').map((line, i) => (
                <React.Fragment key={i}>
                  {/^\s*\d+\.\s+(General|Construction|Materials|Features|Jointing)/i.test(line) ? (
                    <span className="q-heading-red">{line}</span>
                  ) : (
                    line
                  )}
                  {i < String(template.generalDesc || '').split('\n').length - 1 ? '\n' : null}
                </React.Fragment>
              ))}
            </td>
            <td></td><td></td><td></td><td></td>
          </tr>
          <tr className="q-cap-row">
            <td>1.1</td>
            <td>{capacityDisplayText}</td>
            <td>{form.qty}</td>
            <td>{form.rate}</td>
            <td>{form.nos}</td>
            <td>{toFixed2(amount)}</td>
          </tr>
          <tr>
            <td colSpan={4} rowSpan={1} className="q-sub">Sub Total</td>
            <td></td>
            <td>{toFixed2(sub)}</td>
          </tr>
          <tr>
            <td colSpan={4} className="q-sub">GST 18%</td>
            <td></td>
            <td>{toFixed2(gstAmt)}</td>
          </tr>
          <tr>
            <td colSpan={4} className="q-sub">Total</td>
            <td></td>
            <td>{toFixed2(tot)}</td>
          </tr>
        </tbody>
      </table>

      <div className="q-notes">
        <b>Notes:</b>
        <ol>
          {renderNotes(notes, transportLine, craneLine, form.coreCutCharges, form.coreCutChargeValue, form.coreCutChargeMode)}
        </ol>
      </div>

      <div className="q-bank">
        <b>Company`s Bank Details</b>
        {template.bank.map((b, i) => <div key={i}>{b}</div>)}
      </div>
    </div>
  );
}



function renderNotes(
  notes,
  transportLine,
  craneLine,
  coreCutCharges,
  coreCutChargeValue,
  coreCutChargeMode
) {
  const items = [];

  for (let i = 0; i < notes.length; i++) {
    let text = notes[i];

    // Note 2: Transport
    if (i === 1) {
      const isClientScope =
        /client scope|transport charges at actuals/i.test(transportLine || '');

      const amountMatch = (transportLine || '').match(
        /([\d,.]+)\s*\/--\s*pay\s*to\s*direct\s*party/i
      );

      if (isClientScope) {
        text =
          'Transport : Transport Charges at actuals shall be borne by the client';
      } else if (amountMatch) {
        text = `Transport : ${amountMatch[1]}/-- Pay To Direct Party`;
      } else {
        text = `Transport : ${transportLine || ''}`;
      }
    }

    // Note 3: Crane
    if (i === 2) {
      const isClientScope =
        /client scope|eraction crane|crane charges at actuals/i.test(
          craneLine || ''
        );

      const amountMatch = (craneLine || '').match(
        /([\d,.]+)\s*\/--\s*pay\s*to\s*direct\s*party/i
      );

      if (isClientScope) {
        text =
          'Eraction Crane : Crane Charges at actuals shall be borne by the client, subject to site condition and availability';
      } else if (amountMatch) {
        text = `Crane : ${amountMatch[1]}/-- Pay To Direct Party`;
      } else {
        text = `Crane : ${craneLine || ''}`;
      }
    }

    items.push({
      text,
      isRed: i === 1 || i === 2,
    });

    // Insert Corecut Charges after Note 3
    if (i === 2 && coreCutCharges) {
      let coreCutText = 'Corecut Charges :';

      if (coreCutChargeMode === 'client') {
        coreCutText = 'Corecut Charges : Client Scope';
      } else if (coreCutChargeValue !== '') {
        coreCutText = `Corecut Charges : ${coreCutChargeValue}/-- Pay To Direct Party`;
      }

      items.push({
        text: coreCutText,
        isRed: true,
      });
    }
  }

  return items.map((it, i) => (
    <li
      key={i}
      style={
        it.isRed
          ? { color: '#c00000', fontWeight: 'bold' }
          : undefined
      }
    >
      {it.text}
    </li>
  ));
}


