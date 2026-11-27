import { Icon } from "@/components/home/icon";

export function AuthIllustration() {
  return (
    <section className="auth-promo" aria-labelledby="auth-promo-title">
      <div className="auth-illustration-card" aria-hidden="true">
        <div className="auth-illustration-glow" />
        <svg className="auth-grocery-art" viewBox="0 0 660 420" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="333" cy="365" rx="210" ry="23" fill="#D9E7E9" />
          <path d="M181 141h323l-41 149H224l-43-149Z" fill="#FBFEFF" stroke="#B8CCD2" strokeWidth="9" strokeLinejoin="round" />
          <path d="m210 170 30 102m29-102 20 102m40-102 8 102m49-102-4 102m51-102-19 102M192 205h295m-282 34h272m-261 31h252" stroke="#B8CCD2" strokeWidth="6" />
          <path d="m221 286-37 77m259-77 38 77" stroke="#9EB9C1" strokeWidth="10" strokeLinecap="round" />
          <path d="M172 142h-25c-12 0-20-12-16-23 3-8 10-13 20-13h24" stroke="#F46B52" strokeWidth="15" strokeLinecap="round" />
          <path d="M481 362h40" stroke="#A8C2C8" strokeWidth="10" strokeLinecap="round" />
          <path d="M268 148c-9-59 15-94 53-105 28 33 26 72-9 112" fill="#35B967" />
          <path d="M307 150c8-71 44-103 84-99 17 42-2 82-49 108" fill="#53C96D" />
          <path d="M365 151c27-63 66-81 102-67 3 44-25 73-79 86" fill="#36B95F" />
          <path d="M420 157c43-46 83-49 110-24-13 39-47 56-97 48" fill="#6ACB66" />
          <path d="M270 161c-23-50-13-86 17-105 36 19 45 55 13 105" fill="#6BCB53" />
          <path d="M286 151c-8-35-8-69 1-100m20 98 21-91m27 93 46-83m-4 92 70-58" stroke="#279B52" strokeWidth="6" strokeLinecap="round" />
          <path d="M203 150c-4-36 19-57 47-52 15 25 4 50-25 63" fill="#8BBE37" />
          <path d="M203 157c-31-24-35-52-16-72 31 6 45 29 34 60" fill="#70AD31" />
          <path d="M249 171c-11-41 6-67 35-69 22 25 16 52-13 71" fill="#E89C2C" />
          <path d="M238 179c-27-29-25-57 0-74 29 13 37 40 17 67" fill="#F5BD36" />
          <path d="M300 174c-22-42-9-72 23-82 29 22 31 52 2 82" fill="#E94C3D" />
          <path d="M314 97c-6-15-1-24 10-29 12 8 13 19 2 29" fill="#319952" />
          <path d="M359 170c-12-42 7-68 38-66 21 26 14 53-17 71" fill="#853FA0" />
          <path d="M381 173c-1-43 22-65 52-56 16 30 5 55-29 68" fill="#F4C43F" />
          <path d="M416 181c-11-47 11-73 46-67 22 31 10 61-26 77" fill="#E74536" />
          <path d="M431 113c-3-16 4-25 16-28 10 11 8 22-5 30" fill="#4AA954" />
          <path d="M271 221c-10-36 6-60 34-59 19 22 13 46-14 63" fill="#2DAF6A" />
          <path d="M330 226c-8-39 12-62 42-56 17 28 6 52-26 65" fill="#F39B28" />
          <path d="M377 223c-10-34 4-56 31-56 18 22 13 44-13 60" fill="#45B947" />
          <circle cx="248" cy="207" r="21" fill="#F8C443" /><circle cx="452" cy="215" r="24" fill="#F1B333" />
          <path d="M515 45h86v301h-86z" fill="#FFF2EF" opacity=".7" />
          <path d="M515 45h86v80h-86z" fill="#F8DCD6" opacity=".7" />
          <path d="M530 124c8-34 26-53 52-62m-37 72c7-25 23-39 44-46m-40 239c10-40 24-65 43-75" stroke="#75BF6F" strokeWidth="13" strokeLinecap="round" opacity=".55" />
        </svg>
      </div>
      <h2 id="auth-promo-title">FreshCart - Your One-Stop Shop for Fresh Products</h2>
      <p>Join thousands of happy customers who trust FreshCart for their daily grocery needs</p>
      <div className="auth-promo-perks"><span><Icon name="truck" /> Free Delivery</span><span><Icon name="shield" /> Secure Payment</span><span><Icon name="support" /> 24/7 Support</span></div>
    </section>
  );
}
