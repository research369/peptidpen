interface AgeGateModalProps {
  onConfirm: () => void;
  english?: boolean;
}

export default function AgeGateModal({ onConfirm, english=false }: AgeGateModalProps) {
  const t=(de:string,en:string)=>english?en:de;
  return (
    <div className="fixed inset-0 z-[100] bg-brand-dark/95 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl text-center">
        <div className="text-5xl mb-4">🔬</div>
        <h2 className="text-2xl font-bold text-brand-dark mb-3">
          {t("Forschungsplattform","Research platform")}
        </h2>
        <p className="text-gray-600 mb-6 leading-relaxed text-sm">
          {t("Diese Website richtet sich ausschließlich an Forscher und wissenschaftlich tätige Personen. Alle Produkte sind Research Use Only und nicht zur menschlichen Anwendung bestimmt.","This website is exclusively for researchers and scientific professionals. All products are Research Use Only and not for human use.")}
        </p>
        <div className="bg-gray-50 rounded-2xl p-4 mb-6 text-left space-y-2">
          <div className="flex items-start gap-2 text-sm text-gray-600">
            <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
            {t("Ich bin mindestens 18 Jahre alt","I am at least 18 years old")}
          </div>
          <div className="flex items-start gap-2 text-sm text-gray-600">
            <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
            {t("Ich nutze diese Seite ausschließlich zu Forschungszwecken","I use this website exclusively for research")}
          </div>
          <div className="flex items-start gap-2 text-sm text-gray-600">
            <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
            {t("Ich verstehe, dass die Produkte nicht zur menschlichen Anwendung bestimmt sind","I understand that the products are not for human use")}
          </div>
        </div>
        <button
          onClick={onConfirm}
          className="btn-primary w-full text-base py-4"
        >
          {t("Bestätigen & Weiter zur Forschungsplattform","Confirm & continue")}
        </button>
        <p className="text-xs text-gray-400 mt-4">
          {t("Mit dem Klick bestätigst du die oben genannten Punkte.","By clicking, you confirm the statements above.")}
        </p>
      </div>
    </div>
  );
}
