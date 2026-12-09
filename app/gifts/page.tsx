import Link from 'next/link';
import WeddingFrame from '@/components/wedding-frame';
import CopyAccount from '@/components/copy-account';

export const metadata = {
  title: 'Gifts | Princess & Chijioke',
  description: 'A note of thanks from Princess and Chijioke.',
};

export default function Gifts() {
  return (
    <WeddingFrame active="/gifts">
      <section className="gifts-page">
        <div className="gifts-intro">
          <p className="wedding-kicker">WITH GRATEFUL HEARTS</p>
          <h1>
            Your love is
            <br />
            <em>our greatest gift.</em>
          </h1>
          <p className="gifts-message">
            Sharing this special day with you means the world to us. Your love,
            prayers and presence are the most precious gifts we could receive.
            Should you wish to bless us further, a contribution towards our new
            life together would be received with heartfelt gratitude. Thank
            you for being part of our story.
          </p>
          <p className="gifts-signature">With love, Princess & Chijioke</p>
        </div>
        <div className="gift-accounts">
          <h2>For those who wish to give</h2>
          <div className="gift-account-grid">
            <article className="gift-account">
              <p className="wedding-kicker">NAIRA · NGN</p>
              <h3>Providus Bank</h3>
              <dl>
                <div>
                  <dt>Account name</dt>
                  <dd>Agu Nnenna Princess</dd>
                </div>
                <div>
                  <dt>Account number</dt>
                  <dd className="account-value">
                    6506332258{' '}
                    <CopyAccount
                      value="6506332258"
                      label="Providus account number"
                    />
                  </dd>
                </div>
              </dl>
            </article>
            <article className="gift-account">
              <p className="wedding-kicker">US DOLLARS & POUNDS · USD / GBP</p>
              <h3>Revolut Bank</h3>
              <dl>
                <div>
                  <dt>Beneficiary</dt>
                  <dd>Chijioke Nwafor</dd>
                </div>
                <div>
                  <dt>Account number / IBAN</dt>
                  <dd className="account-value">
                    LT553250009584088250{' '}
                    <CopyAccount
                      value="LT553250009584088250"
                      label="Revolut IBAN"
                    />
                  </dd>
                </div>
                <div>
                  <dt>SWIFT code</dt>
                  <dd>RVUALT2V</dd>
                </div>
                <div>
                  <dt>Sort code / routing code / BIC</dt>
                  <dd>REVOLT21</dd>
                </div>
              </dl>
            </article>
            <article className="gift-account">
              <p className="wedding-kicker">EURO · EUR</p>
              <h3>Millennium BCP</h3>
              <dl>
                <div>
                  <dt>Account name</dt>
                  <dd>Chijioke Nwafor</dd>
                </div>
                <div>
                  <dt>IBAN</dt>
                  <dd className="account-value">
                    PT50003300004571198206005{' '}
                    <CopyAccount
                      value="PT50003300004571198206005"
                      label="Millennium BCP IBAN"
                    />
                  </dd>
                </div>
                <div>
                  <dt>BIC / SWIFT code</dt>
                  <dd>BCOMPTPL</dd>
                </div>
              </dl>
            </article>
          </div>
        </div>
        <Link className="gifts-return" href="/">
          Back to the wedding details
        </Link>
      </section>
    </WeddingFrame>
  );
}
