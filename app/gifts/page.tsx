import Link from 'next/link';
import WeddingFrame from '@/components/wedding-frame';
import CopyAccount from '@/components/copy-account';

export const metadata = {
  title: 'Gifts | Princess & Chijioke',
  description: 'A note of thanks from Princess and Chijioke.',
};

type Field = {
  label: string;
  value: string;
  /** Accessible name for the copy button; fields without one are not copyable. */
  copy?: string;
  /** Show the value in groups of four, the usual way to print an IBAN. */
  grouped?: boolean;
};

const accounts: { currency: string; bank: string; fields: Field[] }[] = [
  {
    currency: 'NAIRA · NGN',
    bank: 'Providus Bank',
    fields: [
      { label: 'Account name', value: 'Agu Nnenna Princess' },
      {
        label: 'Account number',
        value: '6506332258',
        copy: 'Providus account number',
      },
    ],
  },
  {
    currency: 'US DOLLARS & POUNDS · USD / GBP',
    bank: 'Revolut Bank',
    fields: [
      { label: 'Account name', value: 'Chijioke Nwafor' },
      {
        label: 'Account number / IBAN',
        value: 'LT553250009584088250',
        copy: 'Revolut IBAN',
        grouped: true,
      },
      { label: 'SWIFT code', value: 'RVUALT2V', copy: 'Revolut SWIFT code' },
      {
        label: 'Sort code / routing code / BIC',
        value: 'REVOLT21',
        copy: 'Revolut sort code, routing code or BIC',
      },
    ],
  },
  {
    currency: 'EURO · EUR',
    bank: 'Millennium BCP',
    fields: [
      { label: 'Account name', value: 'Chijioke Nwafor' },
      {
        label: 'IBAN',
        value: 'PT50003300004571198206005',
        copy: 'Millennium BCP IBAN',
        grouped: true,
      },
      {
        label: 'BIC / SWIFT code',
        value: 'BCOMPTPL',
        copy: 'Millennium BCP BIC or SWIFT code',
      },
    ],
  },
];

const groupInFours = (value: string) => value.replace(/(.{4})(?=.)/g, '$1 ');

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
          <h2 data-reveal>For those who wish to give</h2>
          <div className="gift-account-grid">
            {accounts.map((account) => (
              <article className="gift-account" key={account.bank} data-reveal>
                <p className="wedding-kicker">{account.currency}</p>
                <h3>{account.bank}</h3>
                <dl>
                  {account.fields.map((field) => (
                    <div key={field.label}>
                      <dt>{field.label}</dt>
                      {field.copy ? (
                        <dd className="account-value">
                          <span className="account-number">
                            {field.grouped
                              ? groupInFours(field.value)
                              : field.value}
                          </span>
                          <CopyAccount value={field.value} label={field.copy} />
                        </dd>
                      ) : (
                        <dd>{field.value}</dd>
                      )}
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </div>
        <Link className="gifts-return" href="/">
          Back to the wedding details
        </Link>
      </section>
    </WeddingFrame>
  );
}
