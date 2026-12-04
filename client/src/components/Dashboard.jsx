import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';

function Brand({ compact = false }) {
  return (
    <div className={`brand${compact ? ' brand--compact' : ''}`}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M16 3.5 28 10v12L16 28.5 4 22V10L16 3.5Z" fill="currentColor" />
          <path d="m10.5 16 3.7 3.7 7.8-8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="brand-name">orbit<span>crm</span></span>
    </div>
  );
}

function CustomerForm({ customer, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    company: customer?.company || '',
    address: customer?.address || '',
    notes: customer?.notes || '',
  }));
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSaving, onClose]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    try {
      await onSave(Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()])));
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !isSaving) onClose();
    }}>
      <section aria-labelledby="customer-form-title" aria-modal="true" className="customer-modal" role="dialog">
        <div className="modal-heading">
          <div>
            <span className="section-kicker">{customer ? 'CUSTOMER DETAILS' : 'NEW RELATIONSHIP'}</span>
            <h2 id="customer-form-title">{customer ? 'Edit customer' : 'Add a customer'}</h2>
            <p>Keep the important details close at hand.</p>
          </div>
          <button aria-label="Close form" className="icon-button modal-close" disabled={isSaving} onClick={onClose} type="button">×</button>
        </div>
        {error && <div className="notice notice--error" role="alert">{error}</div>}
        <form className="customer-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field"><span>Customer name <b>*</b></span><input autoFocus name="name" placeholder="e.g. Jamie Lee" required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></label>
            <label className="field"><span>Email address <b>*</b></span><input name="email" placeholder="jamie@company.com" required type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} /></label>
            <label className="field"><span>Phone number</span><input name="phone" placeholder="+1 (555) 000-0000" type="tel" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} /></label>
            <label className="field"><span>Company</span><input name="company" placeholder="Company name" value={form.company} onChange={(event) => setForm((current) => ({ ...current, company: event.target.value }))} /></label>
            <label className="field form-grid__wide"><span>Address</span><input name="address" placeholder="Street, city, region" value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} /></label>
            <label className="field form-grid__wide"><span>Notes</span><textarea name="notes" placeholder="Anything useful to remember..." rows="3" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} /></label>
          </div>
          <div className="modal-actions">
            <button className="button button--quiet" disabled={isSaving} onClick={onClose} type="button">Cancel</button>
            <button className="button button--primary" disabled={isSaving} type="submit">{isSaving ? 'Saving...' : customer ? 'Save changes' : 'Add customer'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function Dashboard({ token, user, onSignOut }) {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [activeCustomer, setActiveCustomer] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const [isDeleting, setIsDeleting] = useState('');

  const loadCustomers = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const result = await api.getCustomers(token);
      setCustomers(result.data?.customers || []);
    } catch (error) {
      setLoadError(error.message);
      if (error.status === 401) onSignOut();
    } finally {
      setIsLoading(false);
    }
  }, [token, onSignOut]);

  useEffect(() => {
    let active = true;
    api.getCustomers(token)
      .then((result) => {
        if (active) setCustomers(result.data?.customers || []);
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(error.message);
        if (error.status === 401) onSignOut();
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [token, onSignOut]);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const visibleCustomers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return customers;
    return customers.filter((customer) => [customer.name, customer.email, customer.company, customer.phone]
      .some((value) => value?.toLowerCase().includes(normalizedQuery)));
  }, [customers, query]);

  const handleSave = async (customerData) => {
    try {
      if (activeCustomer) {
        await api.updateCustomer(token, activeCustomer._id, customerData);
        setNotice({ type: 'success', text: 'Customer details updated.' });
      } else {
        await api.createCustomer(token, customerData);
        setNotice({ type: 'success', text: 'Customer added to your workspace.' });
      }
      setIsFormOpen(false);
      setActiveCustomer(null);
      await loadCustomers();
    } catch (error) {
      if (error.status === 401) onSignOut();
      throw error;
    }
  };

  const handleDelete = async (customer) => {
    if (!window.confirm(`Remove ${customer.name} from your customer list?`)) return;
    setIsDeleting(customer._id);
    try {
      await api.deleteCustomer(token, customer._id);
      setCustomers((current) => current.filter((item) => item._id !== customer._id));
      setNotice({ type: 'success', text: `${customer.name} was removed.` });
    } catch (error) {
      if (error.status === 401) onSignOut();
      setNotice({ type: 'error', text: error.message });
    } finally {
      setIsDeleting('');
    }
  };

  const dateLabel = (date) => date
    ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date))
    : '—';
  const initials = user.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('');

  return (
    <main className="workspace">
      <aside className="sidebar">
        <Brand compact />
        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace navigation">
          <a aria-current="page" className="side-nav-link side-nav-link--active" href="#customers"><span className="nav-icon" aria-hidden="true">▦</span>Customers<span className="nav-count">{customers.length}</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><span className="note-spark" aria-hidden="true">✦</span><strong>People first.</strong><span>Good relationships are good business.</span></div>
          <div className="sidebar-profile">
            <span className="profile-avatar">{initials || 'U'}</span>
            <span className="profile-copy"><strong>{user.name}</strong><small>{user.email}</small></span>
            <button aria-label="Sign out" className="icon-button signout-button" onClick={onSignOut} title="Sign out" type="button">→</button>
          </div>
        </div>
      </aside>

      <section className="main-area" id="customers">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>Customers</strong></div>
          <div className="topbar-right"><span className="secure-label"><span /> PRIVATE WORKSPACE</span><button className="topbar-avatar" onClick={onSignOut} title="Sign out" type="button">{initials || 'U'}</button></div>
        </header>
        <div className="content">
          <div className="page-intro">
            <div><span className="section-kicker">YOUR RELATIONSHIPS</span><h1>Customers<span className="title-period">.</span></h1><p>A thoughtful view of the people and businesses you work with.</p></div>
            <button className="button button--primary add-customer-button" onClick={() => { setActiveCustomer(null); setIsFormOpen(true); }} type="button"><span aria-hidden="true">+</span> Add customer</button>
          </div>

          <div className="stats-row">
            <article className="stat-card"><div className="stat-icon stat-icon--blue" aria-hidden="true">◎</div><div><span className="stat-label">TOTAL CUSTOMERS</span><strong>{customers.length}</strong></div></article>
            <article className="stat-card"><div className="stat-icon stat-icon--green" aria-hidden="true">↗</div><div><span className="stat-label">WITH A COMPANY</span><strong>{customers.filter((customer) => customer.company).length}</strong></div></article>
            <article className="stat-card stat-card--welcome"><div className="welcome-orbit" aria-hidden="true">✳</div><div><span className="stat-label">A GOOD DAY TO CONNECT</span><strong>Build the relationship.</strong></div></article>
          </div>

          <section aria-labelledby="customer-list-title" className="customer-section">
            <div className="list-heading">
              <div><h2 id="customer-list-title">All customers <span>{customers.length}</span></h2><p>Your customer records, all in one place.</p></div>
              <div className="list-controls">
                <label className="search-field"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none"><circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.5" /><path d="m13.2 13.2 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg><input aria-label="Search customers" onChange={(event) => setQuery(event.target.value)} placeholder="Search customers..." value={query} /></label>
                <button aria-label="Refresh customers" className="icon-button refresh-button" disabled={isLoading} onClick={loadCustomers} title="Refresh list" type="button">↻</button>
              </div>
            </div>
            {notice && <div className={`toast toast--${notice.type}`} role="status">{notice.text}</div>}
            {loadError && <div className="load-error" role="alert"><span>{loadError}</span><button className="text-button" onClick={loadCustomers} type="button">Try again</button></div>}

            <div className="customer-table-wrap">
              <table className="customer-table">
                <thead><tr><th>NAME</th><th>COMPANY</th><th>EMAIL ADDRESS</th><th>PHONE</th><th>ADDED</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {!isLoading && visibleCustomers.map((customer) => (
                    <tr key={customer._id}>
                      <td><div className="customer-name-cell"><span className="customer-initial">{customer.name?.trim().charAt(0).toUpperCase() || '?'}</span><strong>{customer.name}</strong></div></td>
                      <td>{customer.company || <span className="muted-dash">—</span>}</td>
                      <td><a className="customer-email" href={`mailto:${customer.email}`}>{customer.email}</a></td>
                      <td>{customer.phone || <span className="muted-dash">—</span>}</td>
                      <td className="date-cell">{dateLabel(customer.createdAt)}</td>
                      <td><div className="row-actions"><button aria-label={`Edit ${customer.name}`} className="icon-button row-action" onClick={() => { setActiveCustomer(customer); setIsFormOpen(true); }} title="Edit customer" type="button">✎</button><button aria-label={`Delete ${customer.name}`} className="icon-button row-action row-action--delete" disabled={isDeleting === customer._id} onClick={() => handleDelete(customer)} title="Delete customer" type="button">⌫</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {isLoading && <div className="table-state"><span className="spinner" /> Loading your customers...</div>}
              {!isLoading && !loadError && visibleCustomers.length === 0 && (
                <div className="empty-state"><span className="empty-icon" aria-hidden="true">◎</span><h3>{query ? 'No matching customers' : 'Your customer list starts here'}</h3><p>{query ? 'Try another name, company, email, or phone number.' : 'Add your first customer and keep every important detail close.'}</p>{!query && <button className="button button--secondary" onClick={() => setIsFormOpen(true)} type="button">Add your first customer</button>}</div>
              )}
            </div>
            <div className="list-footer"><span>Showing <strong>{visibleCustomers.length}</strong> of <strong>{customers.length}</strong> customers</span><span>Customer details are visible only to you.</span></div>
          </section>
          <footer className="workspace-footer"><span>ORBIT CRM</span><span>Good business is built on good relationships.</span></footer>
        </div>
      </section>
      {isFormOpen && <CustomerForm customer={activeCustomer} onClose={() => { setIsFormOpen(false); setActiveCustomer(null); }} onSave={handleSave} />}
    </main>
  );
}
