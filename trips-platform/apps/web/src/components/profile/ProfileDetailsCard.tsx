"use client";

import { useState, type FormEvent } from "react";
import type { UserProfile } from "./types";

export function ProfileDetailsCard({
  user,
  isEditing,
  onSave,
}: {
  user: UserProfile;
  isEditing: boolean;
  onSave: (updated: UserProfile) => Promise<void> | void;
}) {
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone || "");
  const [city, setCity] = useState(user.city || "");
  const [bio, setBio] = useState(user.bio || "");
  const [handle, setHandle] = useState(user.handle || "");
  const [instagramUrl, setInstagramUrl] = useState(user.instagramUrl || "");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSave({
        ...user,
        fullName: fullName.trim() || user.fullName,
        phone: phone.trim(),
        city: city.trim(),
        bio: bio.trim(),
        handle: user.role === "creator" ? handle.trim() : user.handle,
        instagramUrl:
          user.role === "creator" ? instagramUrl.trim() : user.instagramUrl,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-7 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="inline-flex h-[32px] items-center rounded-full bg-white dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f141c] dark:text-[#eef0f4]">
            Account Details
          </span>
          <h2 className="mt-3 text-[24px] font-medium tracking-[-0.035em] text-[#0f141c] dark:text-[#eef0f4]">
            Personal{" "}
            <span className="font-serif italic font-semibold text-[#1b2236] dark:text-[#dfe5f3]">
              information.
            </span>
          </h2>
        </div>

        {savedNotice && (
          <span className="rounded-full bg-[#2f6bff]/15 px-3.5 py-1.5 text-[12px] font-medium text-[#2f6bff]">
            Changes saved
          </span>
        )}
      </div>

      {isEditing ? (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
                Full name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-[48px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
                WhatsApp / Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="h-[48px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
                Home city
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Pune, Maharashtra"
                className="h-[48px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#8b919b]">
                Email (verified)
              </label>
              <input
                type="email"
                value={user.email}
                disabled
                className="h-[48px] w-full cursor-not-allowed rounded-[16px] bg-[#e7e8eb]/60 dark:bg-[#171c26] px-4 text-[14px] text-[#8b919b]"
              />
            </div>

            {user.role === "creator" && (
              <>
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
                    Creator handle
                  </label>
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="@mountainwithaarav"
                    className="h-[48px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
                    Social profile URL
                  </label>
                  <input
                    type="url"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    placeholder="https://instagram.com/..."
                    className="h-[48px] w-full rounded-[16px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
              Traveler bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-[16px] bg-white dark:bg-[#0b0e14] p-4 text-[14px] text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-[48px] items-center justify-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-7 text-[14px] font-medium text-white dark:text-[#0b0e14] transition-colors hover:bg-[#2f6bff] hover:text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      ) : (
        <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] p-4">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
              Full Name
            </dt>
            <dd className="mt-1.5 text-[15px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
              {user.fullName}
            </dd>
          </div>

          <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] p-4">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
              Email Address
            </dt>
            <dd className="mt-1.5 text-[15px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
              {user.email}
            </dd>
          </div>

          <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] p-4">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
              WhatsApp / Phone
            </dt>
            <dd className="mt-1.5 text-[15px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
              {user.phone || "Not added yet"}
            </dd>
          </div>

          <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] p-4">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
              Home Base
            </dt>
            <dd className="mt-1.5 text-[15px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
              {user.city || "India"}
            </dd>
          </div>

          {user.role === "creator" && (
            <>
              <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] p-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
                  Creator Handle
                </dt>
                <dd className="mt-1.5 text-[15px] font-medium text-[#2f6bff]">
                  {user.handle || "—"}
                </dd>
              </div>

              <div className="rounded-[20px] bg-white dark:bg-[#0b0e14] p-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]">
                  Social Link
                </dt>
                <dd className="mt-1.5 truncate text-[15px] font-medium text-[#0f141c] dark:text-[#eef0f4]">
                  {user.instagramUrl ? (
                    <a
                      href={user.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-[#e7e8eb] underline-offset-4 hover:text-[#2f6bff]"
                    >
                      {user.instagramUrl.replace(/^https?:\/\//, "")}
                    </a>
                  ) : (
                    "Not linked"
                  )}
                </dd>
              </div>
            </>
          )}
        </dl>
      )}
    </section>
  );
}