export function MinimalClub() {
  return (
    <section id="klubbar" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="bg-[#f6f6f6] px-6 py-20 text-center sm:px-16">
          <p className="text-[13px] text-[#6f6f6f]">För klubbar och lag</p>
          <h2 className="mt-3 text-[30px] leading-tight font-semibold tracking-tight text-[#111111] sm:text-[40px]">
            Egna kläder i klubbens färger
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-[16px] text-[#6f6f6f]">
            Vi tar fram trikåer, rashguards och shorts med er logga och era
            färger. Berätta vad ni behöver så skickar vi en offert.
          </p>
          <div className="mt-8">
            <a
              href="mailto:ops@minorda.com?subject=Offertförfrågan%20för%20klubb"
              className="inline-flex bg-[#c1f100] px-7 py-3 text-[14px] font-semibold text-[#111111] hover:bg-[#b0dc00]"
            >
              Begär offert
            </a>
          </div>
          <p className="mt-3 text-[13px] text-[#6f6f6f]">
            Svar inom två arbetsdagar
          </p>
        </div>
      </div>
    </section>
  );
}
