import React, { useState, useRef, useEffect } from 'react';
import { Shield, Lock, FileText, CheckCircle2 } from 'lucide-react';

const NDA_TEXT = `NON-DISCLOSURE AGREEMENT (NDA)

EFFECTIVE DATE: This agreement is effective as of the date of digital acceptance below.

PARTIES:
This Non-Disclosure Agreement ("Agreement") is entered into by and between:
• The Disclosing Party: The startup founder/owner ("Founder") who has shared confidential business information through the FoundersKick platform.
• The Receiving Party: The individual ("Recipient") who is being granted access to private startup information after accepting this NDA.

1. DEFINITION OF CONFIDENTIAL INFORMATION
"Confidential Information" refers to any and all non-public information disclosed by the Founder to the Recipient, whether orally, in writing, or by any other means, including but not limited to:
   a) Business ideas, concepts, strategies, and plans;
   b) Product or service descriptions, features, and roadmaps;
   c) Technical data, algorithms, source code, designs, and specifications;
   d) Financial information, projections, and funding details;
   e) Marketing strategies, customer data, and market research;
   f) Any other information marked or reasonably understood to be confidential.

2. OBLIGATIONS OF THE RECEIVING PARTY
The Recipient agrees to:
   a) Hold all Confidential Information in strict confidence;
   b) Not disclose, publish, or otherwise reveal any Confidential Information to any third party without the prior written consent of the Founder;
   c) Not use the Confidential Information for any purpose other than evaluating the potential collaboration or partnership with the startup;
   d) Not copy, reproduce, or duplicate any Confidential Information except as reasonably necessary for the permitted purpose;
   e) Take all reasonable measures to protect the confidentiality of the information, using at least the same degree of care used to protect their own confidential information.

3. RESTRICTIONS
The Recipient shall NOT:
   a) Share, forward, screenshot, or transmit any private startup information to any person, entity, or platform not authorized by the Founder;
   b) Use the Confidential Information to develop, create, or assist in creating any competing product, service, or business;
   c) Reverse-engineer, deconstruct, or derive any product or process from the Confidential Information;
   d) Resell, license, or commercially exploit any Confidential Information;
   e) Store Confidential Information on unsecured devices or share through unsecured channels.

4. EXCLUSIONS
This Agreement does not apply to information that:
   a) Is or becomes publicly available through no fault of the Recipient;
   b) Was already known to the Recipient prior to disclosure, as evidenced by written records;
   c) Is independently developed by the Recipient without use of the Confidential Information;
   d) Is disclosed with the prior written approval of the Founder.

5. TERM AND DURATION
   a) This NDA shall remain in effect for a period of two (2) years from the date of acceptance;
   b) Obligations of confidentiality shall survive the termination of this Agreement for an additional period of one (1) year;
   c) The Founder may extend or modify the duration with prior written notice.

6. BREACH AND REMEDIES
   a) Any breach of this Agreement may result in immediate revocation of access to the Confidential Information on the FoundersKick platform;
   b) The Founder reserves the right to seek legal remedies, including injunctive relief and damages, for any breach of this Agreement;
   c) The Recipient acknowledges that monetary damages may be insufficient to remedy a breach and that the Founder may seek equitable relief.

7. INTELLECTUAL PROPERTY
   a) All Confidential Information remains the sole property of the Founder;
   b) No license, intellectual property right, or ownership interest is granted to the Recipient by this Agreement;
   c) The Recipient shall not file any patent, trademark, or copyright application based on the Confidential Information.

8. RETURN OF INFORMATION
Upon request by the Founder or upon termination of this Agreement:
   a) The Recipient shall promptly return or destroy all copies of the Confidential Information;
   b) The Recipient shall certify in writing that all Confidential Information has been returned or destroyed.

9. GOVERNING LAW
This Agreement shall be governed by and construed in accordance with applicable laws. Any disputes arising from this Agreement shall be resolved through arbitration or in the courts of competent jurisdiction.

10. DIGITAL ACCEPTANCE
By checking the agreement checkbox and typing "CONFIRM" below, the Recipient:
   a) Acknowledges having read and understood all terms of this Agreement;
   b) Agrees to be legally bound by the terms and conditions herein;
   c) Confirms that this digital acceptance constitutes a valid and binding signature.

ACKNOWLEDGMENT: This NDA is designed to protect the intellectual property and confidential information of startup founders. Violations may result in legal action and permanent removal from the FoundersKick platform.`;

const NdaModal = ({ startupName, onAccept, onClose, submitting = false }) => {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const scrollRef = useRef(null);

  const isConfirmValid = confirmText.trim() === 'CONFIRM';
  const canSubmit = hasScrolledToBottom && isChecked && isConfirmValid && !submitting;

  // Track scroll to bottom
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      // Consider "scrolled to bottom" when within 40px of the end
      if (scrollTop + clientHeight >= scrollHeight - 40) {
        setHasScrolledToBottom(true);
      }
    };

    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 backdrop-blur-md"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)' }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl border overflow-hidden animate-fade-in"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-primary)',
          boxShadow: '0 0 60px rgba(255, 45, 45, 0.08), 0 25px 50px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-5 shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: 'rgba(255, 45, 45, 0.1)',
                border: '1px solid rgba(255, 45, 45, 0.25)',
              }}
            >
              <Shield size={20} strokeWidth={1.75} className="text-red-400" />
            </div>
            <div>
              <p className="font-mono text-[9px] tracking-[0.4em] uppercase text-red-500/70">
                Confidential Access
              </p>
              <h2
                className="font-bebas text-2xl tracking-tight leading-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                NON-DISCLOSURE AGREEMENT
              </h2>
            </div>
          </div>

          <div
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg mt-2"
            style={{
              backgroundColor: 'rgba(255, 168, 38, 0.06)',
              border: '1px solid rgba(255, 168, 38, 0.2)',
            }}
          >
            <Lock size={14} strokeWidth={2} className="text-amber-400/70 shrink-0" />
            <p className="font-mono text-[10px] text-amber-400/70 leading-relaxed">
              <strong>{startupName}</strong> has marked their idea as private. You must accept this
              NDA to access confidential information.
            </p>
          </div>

          <div
            className="h-px mt-5"
            style={{
              background: 'linear-gradient(to right, rgba(255,45,45,0.3), transparent)',
            }}
          />
        </div>

        {/* NDA Content — Scrollable */}
        <div className="flex-1 overflow-hidden px-8 pb-2">
          <div className="flex items-center gap-2 mb-3">
            <FileText size={14} strokeWidth={1.75} style={{ color: 'var(--text-muted)' }} />
            <p
              className="font-mono text-[9px] tracking-[0.3em] uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              Legal Agreement — Read Carefully
            </p>
            {!hasScrolledToBottom && (
              <span className="ml-auto font-mono text-[8px] tracking-wider uppercase text-amber-400/60 animate-pulse">
                ↓ Scroll to continue
              </span>
            )}
            {hasScrolledToBottom && (
              <span className="ml-auto font-mono text-[8px] tracking-wider uppercase text-green-400/60">
                ✓ Read
              </span>
            )}
          </div>
          <div
            ref={scrollRef}
            className="overflow-y-auto pr-3"
            style={{
              maxHeight: 'calc(92vh - 400px)',
              minHeight: '200px',
            }}
          >
            <div
              className="rounded-xl px-5 py-4 border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-secondary)',
              }}
            >
              <pre
                className="font-mono text-[11px] leading-[1.7] whitespace-pre-wrap"
                style={{ color: 'var(--text-tertiary)' }}
              >
                {NDA_TEXT}
              </pre>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div
          className="px-8 py-6 shrink-0 space-y-4 border-t"
          style={{ borderColor: 'var(--border-secondary)' }}
        >
          {/* Checkbox */}
          <label
            className={`flex items-start gap-3 cursor-pointer select-none group ${
              !hasScrolledToBottom ? 'opacity-40 pointer-events-none' : ''
            }`}
          >
            <div className="mt-0.5 shrink-0">
              <div
                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                  isChecked
                    ? 'border-red-500 bg-red-600/20'
                    : 'border-[var(--border-hover)] group-hover:border-red-500/50'
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  if (hasScrolledToBottom) setIsChecked(!isChecked);
                }}
              >
                {isChecked && <CheckCircle2 size={14} strokeWidth={2.5} className="text-red-400" />}
              </div>
            </div>
            <span
              className="font-mono text-[11px] leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
              onClick={(e) => {
                e.preventDefault();
                if (hasScrolledToBottom) setIsChecked(!isChecked);
              }}
            >
              I have read and agree to the terms and conditions of this Non-Disclosure Agreement. I
              understand that violating these terms may result in legal action and removal from the
              platform.
            </span>
          </label>

          {/* Confirm input */}
          <div className={!isChecked ? 'opacity-40 pointer-events-none' : ''}>
            <p
              className="font-mono text-[9px] tracking-[0.3em] uppercase mb-2"
              style={{ color: 'var(--text-muted)' }}
            >
              Type <span className="text-red-400 font-bold">CONFIRM</span> to proceed
            </p>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type CONFIRM here..."
              disabled={!isChecked}
              className="w-full rounded-lg px-4 py-3 font-mono text-sm transition-all duration-200 focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: `2px solid ${
                  isConfirmValid
                    ? 'rgba(34, 197, 94, 0.5)'
                    : confirmText.length > 0
                      ? 'rgba(255, 45, 45, 0.3)'
                      : 'var(--border-primary)'
                }`,
                color: 'var(--text-primary)',
                boxShadow: isConfirmValid
                  ? '0 0 20px rgba(34, 197, 94, 0.1)'
                  : 'none',
              }}
              autoComplete="off"
              spellCheck="false"
            />
            {confirmText.length > 0 && !isConfirmValid && (
              <p className="font-mono text-[9px] text-red-400/60 mt-1.5 tracking-wider">
                ✕ Must type exactly "CONFIRM" (case-sensitive)
              </p>
            )}
            {isConfirmValid && (
              <p className="font-mono text-[9px] text-green-400/70 mt-1.5 tracking-wider">
                ✓ Confirmed
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-between pt-1">
            <button
              onClick={onClose}
              className="font-mono text-[10px] px-5 py-2.5 border rounded-full transition-all uppercase tracking-widest cursor-pointer"
              style={{
                borderColor: 'var(--border-primary)',
                color: 'var(--text-muted)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-hover)';
                e.currentTarget.style.color = 'var(--text-tertiary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-primary)';
                e.currentTarget.style.color = 'var(--text-muted)';
              }}
            >
              Decline & Go Back
            </button>
            <button
              disabled={!canSubmit}
              onClick={onAccept}
              className={`font-mono text-[10px] px-6 py-2.5 rounded-full uppercase tracking-widest transition-all duration-300 ${
                canSubmit
                  ? 'border border-green-500/60 bg-green-600/10 text-green-400 hover:bg-green-600/20 hover:shadow-[0_0_24px_rgba(34,197,94,0.15)] cursor-pointer hover:scale-[1.03] active:scale-[0.97]'
                  : 'border border-[var(--border-primary)] text-[var(--text-faint)] cursor-not-allowed'
              }`}
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 border-2 border-green-400/40 border-t-green-400 rounded-full animate-spin" />
                  Processing...
                </span>
              ) : (
                <>🛡️ Accept NDA & View Solution</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NdaModal;
