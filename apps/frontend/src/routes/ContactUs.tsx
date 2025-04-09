import React from "react";
import HomePageHeader from "../components/home-page-header";

export default function ContactUs() {
  return (
    <div className="bg-[#1a1a1a] text-white font-sans">
      <div className="bg-[#9BAED4] p-4">
      <HomePageHeader />
    </div>

      {/* Background image with contact info card */}
      <section className="relative">
        <img
          src="/hospitalimg.jpg"
          alt="Hospital"
          className="w-full h-[1000px] object-cover"
        />
        <div className="absolute top-[20%] left-1/2 transform -translate-x-1/2 w-[40%] bg-white text-[#002d62] p-12 rounded-xl shadow-2xl">
          <h2 className="text-3xl font-bold mb-4">
            Mass General Brigham Healthcare Centers (Foxborough)
          </h2>
          <div className="text-lg space-y-2">
            <p>
              <strong>Address:</strong><br />
              20 &amp; 22 Patriot Place<br />
              Foxborough, MA 02035
            </p>
            <p>
              For new patients, to schedule an appointment: <strong>(866) 378-9164</strong>
            </p>
            <p>
              For existing patients: <strong>(508) 718-4000</strong>
            </p>
            <p>
              For insurance information: <strong>(508) 718-4196</strong>
            </p>
            <p>
              To contact Urgent Care: <strong>(508) 718-4400</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Meet the Doctors Section */}
      <section className="bg-[#1a3a6f] py-8 px-6 text-white">
        <h3 className="text-xl font-bold mb-6">Meet &amp; Contact Our Doctors</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Doctor Card 1 */}
          <div className="bg-[#486288] p-4 text-center rounded-md">
            <img
              src="/ClaireSmith.jpg"
              alt="Claire Smith"
              className="mx-auto w-32 h-32 rounded-full mb-4"
            />
            <h4 className="font-bold text-lg">Claire Smith, MD, MHA</h4>
            <p>Dermatology</p>
          </div>

          {/* Doctor Card 2 */}
          <div className="bg-[#486288] p-4 text-center rounded-md">
            <img
              src="/RichardBrown.png"
              alt="Richard Brown"
              className="mx-auto w-32 h-32 rounded-full mb-4"
            />
            <h4 className="font-bold text-lg">Richard Brown, MD</h4>
            <p>Radiology</p>
          </div>

          {/* Doctor Card 3 */}
          <div className="bg-[#486288] p-4 text-center rounded-md">
            <img
              src="/KristineGarcia.png"
              alt="Kristine Garcia"
              className="mx-auto w-32 h-32 rounded-full mb-4"
            />
            <h4 className="font-bold text-lg">Kristine Garcia, DO</h4>
            <p>Obstetrics/Gynecology</p>
          </div>
        </div>
      </section>
    </div>
  );
}
