export function AgreementText() {
    return (
        <div className="text-sm text-gray-700 space-y-4">
            <div className="text-center font-bold mb-6">
                <h2 className="text-lg">NAMANDARSHAN.COM</h2>
                <h3>Pandit Registration & Service Agreement</h3>
                <p className="text-xs text-gray-500 font-normal">Document Reference: ND-PANDIT-REG-2026</p>
                <p className="text-xs text-gray-500 font-normal">Effective from the date of digital / physical signature</p>
            </div>

            <section>
                <h3 className="font-bold">PARTIES TO THIS AGREEMENT</h3>
                <p>This Pandit Registration and Service Agreement (the "Agreement") is entered into between:</p>
                <ol className="list-decimal pl-5 space-y-2 mt-2">
                    <li><strong>NamanDarshan ("the Platform")</strong>, a digital platform accessible at www.namandarshan.com, providing online booking and facilitation of religious and spiritual services including Puja, Darshan, Chadhava, and related devotional services; and</li>
                    <li><strong>The Registering Pandit ("the Pandit" or "Service Provider")</strong>.</li>
                </ol>
                <p className="mt-2 text-xs italic">Both Parties are collectively referred to as "the Parties."</p>
            </section>

            <section>
                <h3 className="font-bold">RECITALS</h3>
                <ul className="list-disc pl-5 space-y-1">
                    <li><strong>WHEREAS</strong>, the Platform operates a digital marketplace connecting devotees with qualified pandits for the performance of religious services;</li>
                    <li><strong>WHEREAS</strong>, the Pandit possesses the requisite knowledge, credentials, and experience in performing Vedic rituals, puja ceremonies, darshan services, and other religious functions;</li>
                    <li><strong>WHEREAS</strong>, both Parties wish to enter into a formal agreement governing the terms under which the Pandit shall be listed, assigned, and compensated on the Platform;</li>
                </ul>
            </section>

            <section>
                <h3 className="font-bold">ARTICLE 1 - DEFINITIONS</h3>
                <ol className="list-decimal pl-5 space-y-1 text-xs">
                    <li><strong>"Platform"</strong> refers to NamanDarshan.com and all its sub-domains, mobile applications.</li>
                    <li><strong>"Pandit / Priest"</strong> refers to a registered Hindu priest, purohit, or religious professional.</li>
                    <li><strong>"Devotee"</strong> refers to a user or customer who books religious services through the Platform.</li>
                    <li><strong>"Service"</strong> refers to any religious or spiritual activity including but not limited to puja ceremonies, darshan facilitation, chadhava offerings, etc.</li>
                    <li><strong>"Booking"</strong> refers to a confirmed reservation made by a Devotee.</li>
                    <li><strong>"Commission"</strong> refers to the percentage fee retained by the Platform.</li>
                </ol>
            </section>

            <section>
                <h3 className="font-bold">ARTICLE 2 - REGISTRATION & ELIGIBILITY</h3>
                <p className="text-xs">2.1 Eligibility Criteria. To register as a Pandit on the Platform, the applicant must:</p>
                <ul className="list-disc pl-5 text-xs mb-2">
                    <li>Be a practicing Hindu priest, purohit, or trained religious professional;</li>
                    <li>Hold a valid government-issued identity proof (Aadhaar Card, PAN Card, or Passport);</li>
                    <li>Have a functional bank account for receiving payments.</li>
                </ul>
                <p className="text-xs mb-1">2.4 Verification & Approval. The Platform reserves the right to verify all submitted documents and information.</p>
                <p className="text-xs">2.5 False Information. Submission of false, misleading, or forged documents shall result in immediate and permanent ban.</p>
            </section>

            <section>
                <h3 className="font-bold">ARTICLE 4 - SERVICE ASSIGNMENT & BOOKING</h3>
                <p className="text-xs mb-1">4.4 Service Performance. All assigned services must be performed punctually, with full ritual correctness, appropriate attire, and at the location specified.</p>
                <p className="text-xs">4.5 No-Show Policy. Failure to appear for a confirmed booking without prior notice of at least 24 hours incurs penalties and potential suspension.</p>
            </section>

            <section>
                <h3 className="font-bold">ARTICLE 7 - CONDUCT & PROFESSIONAL STANDARDS</h3>
                <p className="text-xs mb-1">7.1 The Pandit shall at all times maintain professional conduct, perform services with devotion, and refrain from soliciting Devotees outside the Platform.</p>
                <p className="text-xs mb-1">7.2 Prohibited Conduct includes harassment, accepting monetary gifts beyond the agreed service fee, or impersonating another professional.</p>
                <p className="text-xs">7.3 Dress Code. The Pandit must wear traditional religious attire during all services.</p>
            </section>

            <section>
                <h3 className="font-bold">ARTICLE 10 & 11 - CONFIDENTIALITY & DATA PRIVACY</h3>
                <p className="text-xs">The Pandit agrees to keep strictly confidential all non-public information and Devotee data, complying with the Privacy Policy and applicable data protection laws. This obligation survives termination of this Agreement for 3 years.</p>
            </section>

            <section>
                <h3 className="font-bold">ARTICLE 15 - GENERAL PROVISIONS</h3>
                <p className="text-xs">15.4 Independent Contractor. The Pandit is an independent contractor and not an employee, agent, or partner of the Platform. The Pandit is solely responsible for their own taxes, insurance, and compliance obligations.</p>
            </section>

            <div className="mt-8 pt-4 border-t border-gray-200">
                <p className="text-xs italic text-center">By continuing, I acknowledge that I have read, understood, and agree to be bound by the terms and conditions set forth in this comprehensive Naman Darshan Pandit Registration Agreement.</p>
            </div>
        </div>
    );
}
