import { useForm } from 'react-hook-form'

function Field({ label, error, children, hint }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error.message}</p>}
    </div>
  )
}

const inputCls = 'input'
const req = (msg) => ({ required: msg })

export function HealthQuoteForm({ onSubmit, defaultValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Full Name" error={errors.fullName}>
        <input className={inputCls} placeholder="e.g. Aarav Sharma" {...register('fullName', req('Full name is required'))} />
      </Field>
      <Field label="Age" error={errors.age}>
        <input type="number" min="18" max="99" className={inputCls} placeholder="e.g. 32" {...register('age', { required: 'Age is required', min: { value: 18, message: 'Must be 18 or older' }, max: { value: 99, message: 'Enter a valid age' } })} />
      </Field>
      <Field label="Gender" error={errors.gender}>
        <select className={inputCls} {...register('gender', req('Select gender'))}>
          <option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option>
        </select>
      </Field>
      <Field label="Mobile Number" error={errors.mobile}>
        <input className={inputCls} placeholder="10-digit mobile number" {...register('mobile', { required: 'Mobile is required', pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit Indian mobile number' } })} />
      </Field>
      <Field label="City" error={errors.city}>
        <input className={inputCls} placeholder="e.g. Mumbai" {...register('city', req('City is required'))} />
      </Field>
      <Field label="Family Members" error={errors.familyMembers}>
        <select className={inputCls} {...register('familyMembers', req('Select family size'))}>
          <option value="">Select</option><option value="1">Just me</option><option value="2">Me + Spouse</option><option value="3">Me + Spouse + 1 Child</option><option value="4">Me + Spouse + 2 Children</option><option value="5">Extended family (5+)</option>
        </select>
      </Field>
      <Field label="Coverage Required" error={errors.coverage}>
        <select className={inputCls} {...register('coverage', req('Select coverage'))}>
          <option value="">Select coverage</option><option value="500000">₹5 Lakh</option><option value="1000000">₹10 Lakh</option><option value="1500000">₹15 Lakh</option><option value="2500000">₹25 Lakh</option>
        </select>
      </Field>
      <Field label="Pre-existing Conditions (optional)">
        <input className={inputCls} placeholder="e.g. Diabetes, Asthma — leave blank if none" {...register('conditions')} />
      </Field>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full !py-3">Get Health Quotes →</button>
      </div>
    </form>
  )
}

export function CarQuoteForm({ onSubmit, defaultValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Registration Number" error={errors.regNo}>
        <input className={inputCls} placeholder="e.g. DL01AB1234" {...register('regNo', { required: 'Registration number is required', pattern: { value: /^[A-Z]{2}\d{1,2}[A-Z]{0,2}\d{4}$/i, message: 'Enter a valid registration number' } })} />
      </Field>
      <Field label="Car Brand" error={errors.brand}>
        <select className={inputCls} {...register('brand', req('Select brand'))}>
          <option value="">Select brand</option><option>Maruti Suzuki</option><option>Hyundai</option><option>Tata</option><option>Mahindra</option><option>Honda</option><option>Toyota</option><option>Kia</option><option>Other</option>
        </select>
      </Field>
      <Field label="Model" error={errors.model}>
        <input className={inputCls} placeholder="e.g. Swift VXi" {...register('model', req('Model is required'))} />
      </Field>
      <Field label="Manufacturing Year" error={errors.year}>
        <input type="number" className={inputCls} placeholder="e.g. 2022" {...register('year', { required: 'Year is required', min: { value: 1990, message: 'Enter a valid year' }, max: { value: 2026, message: 'Enter a valid year' } })} />
      </Field>
      <Field label="Fuel Type" error={errors.fuel}>
        <select className={inputCls} {...register('fuel', req('Select fuel type'))}>
          <option value="">Select fuel</option><option>Petrol</option><option>Diesel</option><option>CNG</option><option>Electric</option><option>Hybrid</option>
        </select>
      </Field>
      <Field label="Previous Insurance" error={errors.prevInsurance}>
        <select className={inputCls} {...register('prevInsurance', req('Select an option'))}>
          <option value="">Select</option><option value="yes">Yes — policy expired / expiring</option><option value="no">No — brand new car</option><option value="expired">Expired more than 90 days ago</option>
        </select>
      </Field>
      <Field label="Policy Type" error={errors.type}>
        <select className={inputCls} {...register('type', req('Select policy type'))}>
          <option value="">Select type</option><option value="comprehensive">Comprehensive</option><option value="third-party">Third Party Only</option>
        </select>
      </Field>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full !py-3">Get Car Quotes →</button>
      </div>
    </form>
  )
}

export function BikeQuoteForm({ onSubmit, defaultValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Registration Number" error={errors.regNo}>
        <input className={inputCls} placeholder="e.g. MH02XY9876" {...register('regNo', { required: 'Registration number is required', pattern: { value: /^[A-Z]{2}\d{1,2}[A-Z]{0,2}\d{4}$/i, message: 'Enter a valid registration number' } })} />
      </Field>
      <Field label="Bike Brand" error={errors.brand}>
        <select className={inputCls} {...register('brand', req('Select brand'))}>
          <option value="">Select brand</option><option>Hero</option><option>Honda</option><option>TVS</option><option>Bajaj</option><option>Royal Enfield</option><option>Yamaha</option><option>Other</option>
        </select>
      </Field>
      <Field label="Model" error={errors.model}>
        <input className={inputCls} placeholder="e.g. Splendor Plus" {...register('model', req('Model is required'))} />
      </Field>
      <Field label="Manufacturing Year" error={errors.year}>
        <input type="number" className={inputCls} placeholder="e.g. 2021" {...register('year', { required: 'Year is required', min: { value: 1990, message: 'Enter a valid year' }, max: { value: 2026, message: 'Enter a valid year' } })} />
      </Field>
      <Field label="Previous Policy" error={errors.prevPolicy}>
        <select className={inputCls} {...register('prevPolicy', req('Select an option'))}>
          <option value="">Select</option><option value="yes">Yes — I have a previous policy</option><option value="no">No — brand new bike</option><option value="expired">Expired</option>
        </select>
      </Field>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full !py-3">Get Bike Quotes →</button>
      </div>
    </form>
  )
}

export function LifeQuoteForm({ onSubmit, defaultValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Full Name" error={errors.fullName}>
        <input className={inputCls} placeholder="e.g. Rohan Mehta" {...register('fullName', req('Full name is required'))} />
      </Field>
      <Field label="Age" error={errors.age}>
        <input type="number" min="18" max="65" className={inputCls} placeholder="e.g. 30" {...register('age', { required: 'Age is required', min: { value: 18, message: 'Must be 18 or older' }, max: { value: 65, message: 'Term plans available up to age 65' } })} />
      </Field>
      <Field label="Annual Income" error={errors.income}>
        <select className={inputCls} {...register('income', req('Select income range'))}>
          <option value="">Select income</option><option value="500000">Up to ₹5 Lakh</option><option value="1000000">₹5–10 Lakh</option><option value="1500000">₹10–15 Lakh</option><option value="2500000">₹15–25 Lakh</option><option value="5000000">Above ₹25 Lakh</option>
        </select>
      </Field>
      <Field label="Occupation" error={errors.occupation}>
        <select className={inputCls} {...register('occupation', req('Select occupation'))}>
          <option value="">Select occupation</option><option>Salaried — Private</option><option>Salaried — Government</option><option>Self-employed / Business</option><option>Professional (Doctor, CA, Lawyer)</option><option>Student</option>
        </select>
      </Field>
      <Field label="Coverage Required" error={errors.coverage}>
        <select className={inputCls} {...register('coverage', req('Select coverage'))}>
          <option value="">Select coverage</option><option value="5000000">₹50 Lakh</option><option value="10000000">₹1 Crore</option><option value="20000000">₹2 Crore</option><option value="50000000">₹5 Crore</option>
        </select>
      </Field>
      <Field label="Policy Duration" error={errors.duration}>
        <select className={inputCls} {...register('duration', req('Select duration'))}>
          <option value="">Select duration</option><option value="20">20 years</option><option value="25">25 years</option><option value="30">30 years</option><option value="40">40 years</option>
        </select>
      </Field>
      <Field label="Do you smoke?" error={errors.smoker}>
        <select className={inputCls} {...register('smoker', req('Select an option'))}>
          <option value="">Select</option><option value="no">No</option><option value="yes">Yes</option>
        </select>
      </Field>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full !py-3">Get Term Life Quotes →</button>
      </div>
    </form>
  )
}

export function TravelQuoteForm({ onSubmit, defaultValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues })
  const today = new Date().toISOString().slice(0, 10)
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Destination" error={errors.destination}>
        <select className={inputCls} {...register('destination', req('Select destination'))}>
          <option value="">Select destination</option><option>USA & Canada</option><option>Europe (Schengen)</option><option>Asia</option><option>UK</option><option>Australia & New Zealand</option><option>Worldwide (excl. USA/Canada)</option>
        </select>
      </Field>
      <Field label="Number of Travellers" error={errors.travellers}>
        <input type="number" min="1" max="10" className={inputCls} placeholder="e.g. 2" {...register('travellers', { required: 'Number of travellers is required', min: { value: 1, message: 'At least 1 traveller' }, max: { value: 10, message: 'Max 10 travellers' } })} />
      </Field>
      <Field label="Trip Start Date" error={errors.startDate}>
        <input type="date" min={today} className={inputCls} {...register('startDate', { required: 'Start date is required' })} />
      </Field>
      <Field label="Trip End Date" error={errors.endDate}>
        <input type="date" min={today} className={inputCls} {...register('endDate', { required: 'End date is required' })} />
      </Field>
      <Field label="Traveller Ages" error={errors.ages}>
        <input className={inputCls} placeholder="e.g. 32, 29" {...register('ages', { required: 'Enter traveller ages', pattern: { value: /^[\d,\s]+$/, message: 'Enter ages separated by commas' } })} />
      </Field>
      <Field label="Full Name" error={errors.fullName}>
        <input className={inputCls} placeholder="Primary traveller name" {...register('fullName', req('Full name is required'))} />
      </Field>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full !py-3">Get Travel Quotes →</button>
      </div>
    </form>
  )
}

export function FamilyHealthQuoteForm({ onSubmit, defaultValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Full Name" error={errors.fullName}>
        <input className={inputCls} placeholder="e.g. Sneha Iyer" {...register('fullName', req('Full name is required'))} />
      </Field>
      <Field label="Your Age" error={errors.age}>
        <input type="number" min="18" max="99" className={inputCls} placeholder="e.g. 35" {...register('age', { required: 'Age is required', min: { value: 18, message: 'Must be 18 or older' }, max: { value: 99, message: 'Enter a valid age' } })} />
      </Field>
      <Field label="Mobile Number" error={errors.mobile}>
        <input className={inputCls} placeholder="10-digit mobile number" {...register('mobile', { required: 'Mobile is required', pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit Indian mobile number' } })} />
      </Field>
      <Field label="City" error={errors.city}>
        <input className={inputCls} placeholder="e.g. Bengaluru" {...register('city', req('City is required'))} />
      </Field>
      <Field label="Family Members Covered" error={errors.familyMembers}>
        <select className={inputCls} {...register('familyMembers', req('Select family size'))}>
          <option value="">Select</option><option value="2">2 members</option><option value="3">3 members</option><option value="4">4 members</option><option value="5">5 members</option><option value="6">6 members</option>
        </select>
      </Field>
      <Field label="Coverage Required" error={errors.coverage}>
        <select className={inputCls} {...register('coverage', req('Select coverage'))}>
          <option value="">Select coverage</option><option value="1000000">₹10 Lakh</option><option value="1500000">₹15 Lakh</option><option value="2500000">₹25 Lakh</option><option value="5000000">₹50 Lakh</option>
        </select>
      </Field>
      <Field label="Pre-existing Conditions (optional)">
        <input className={inputCls} placeholder="Leave blank if none" {...register('conditions')} />
      </Field>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full !py-3">Get Family Health Quotes →</button>
      </div>
    </form>
  )
}

export function BusinessQuoteForm({ onSubmit, defaultValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Business Name" error={errors.businessName}>
        <input className={inputCls} placeholder="e.g. Acme Retail Pvt. Ltd." {...register('businessName', req('Business name is required'))} />
      </Field>
      <Field label="Contact Person" error={errors.fullName}>
        <input className={inputCls} placeholder="Your full name" {...register('fullName', req('Contact person is required'))} />
      </Field>
      <Field label="Business Type" error={errors.businessType}>
        <select className={inputCls} {...register('businessType', req('Select business type'))}>
          <option value="">Select type</option><option>Retail / Shop</option><option>Manufacturing</option><option>IT / Services</option><option>Restaurant / Café</option><option>Other</option>
        </select>
      </Field>
      <Field label="Annual Turnover" error={errors.turnover}>
        <select className={inputCls} {...register('turnover', req('Select turnover'))}>
          <option value="">Select turnover</option><option value="1000000">Up to ₹10 Lakh</option><option value="5000000">₹10–50 Lakh</option><option value="10000000">₹50 Lakh–1 Cr</option><option value="50000000">Above ₹1 Cr</option>
        </select>
      </Field>
      <Field label="Mobile Number" error={errors.mobile}>
        <input className={inputCls} placeholder="10-digit mobile number" {...register('mobile', { required: 'Mobile is required', pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit Indian mobile number' } })} />
      </Field>
      <Field label="Coverage Required" error={errors.coverage}>
        <select className={inputCls} {...register('coverage', req('Select coverage'))}>
          <option value="">Select coverage</option><option value="1000000">₹10 Lakh</option><option value="2500000">₹25 Lakh</option><option value="5000000">₹50 Lakh</option><option value="10000000">₹1 Crore</option>
        </select>
      </Field>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary w-full !py-3">Get Business Quotes →</button>
      </div>
    </form>
  )
}

export const QUOTE_FORMS = {
  health: HealthQuoteForm,
  car: CarQuoteForm,
  bike: BikeQuoteForm,
  life: LifeQuoteForm,
  travel: TravelQuoteForm,
  'family-health': FamilyHealthQuoteForm,
  business: BusinessQuoteForm,
}
