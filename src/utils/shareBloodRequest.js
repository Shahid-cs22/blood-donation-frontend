export const getBloodRequestShareUrl = (request) => {
  const id = request?.requestId || request?._id || '';
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  return id ? `${baseUrl}/requests?requestId=${encodeURIComponent(id)}` : `${baseUrl}/requests`;
};

export const buildBloodRequestShareText = (request) => {
  if (!request) return '';
  const url = getBloodRequestShareUrl(request);
  const dateStr = request.requiredDate
    ? new Date(request.requiredDate).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Immediate';
  const unitsLabel = `${request.unitsRequired || 1} ${request.unitsRequired > 1 ? 'Units' : 'Unit'}`;
  const locationParts = [request.hospitalName, request.hospitalLocation, request.city]
    .filter(Boolean)
    .join(', ');

  const lines = [
    `🚨 *URGENT BLOOD REQUIREMENT (${request.priority || 'Urgent'})*`,
    `🩸 Blood Group: *${request.bloodGroup}* (${unitsLabel})`,
    `👤 Patient: ${request.patientName}`,
    `🏥 Hospital: ${locationParts}`,
    `📅 Needed By: ${dateStr}`
  ];

  if (request.contactPerson || request.contactNumber) {
    lines.push(
      `📞 Contact: ${[request.contactPerson, request.contactNumber].filter(Boolean).join(' - ')}`
    );
  }

  if (request.emergencyDescription) {
    lines.push(`📝 Note: ${request.emergencyDescription}`);
  }

  lines.push(`🔗 View & Help: ${url}`);
  return lines.join('\n');
};

export const copyToClipboard = async (text) => {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
};

export const shareTextOnWhatsApp = (text) => {
  const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
};

export const shareOnWhatsApp = (request) => {
  shareTextOnWhatsApp(buildBloodRequestShareText(request));
};

export const nativeShareContent = async ({ title, text, url }) => {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false;
  }
  await navigator.share({ title, text, url });
  return true;
};

export const nativeShareBloodRequest = async (request) => {
  return nativeShareContent({
    title: `Urgent ${request.bloodGroup} Blood Needed - ${request.hospitalName}`,
    text: buildBloodRequestShareText(request),
    url: getBloodRequestShareUrl(request)
  });
};

export const getCampShareUrl = (camp) => {
  const id = camp?._id || '';
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  return id ? `${baseUrl}/camps?campId=${encodeURIComponent(id)}` : `${baseUrl}/camps`;
};

export const buildCampShareText = (camp) => {
  if (!camp) return '';
  const url = getCampShareUrl(camp);
  const dateStr = camp.date
    ? new Date(camp.date).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Upcoming';
  const timeWindow = [camp.startTime, camp.endTime].filter(Boolean).join(' - ');
  const venueParts = [camp.venue, camp.address, camp.city].filter(Boolean).join(', ');

  const lines = [
    `🩸 *BLOOD DONATION CAMP*`,
    `🏕️ *${camp.campName}*`,
    `📅 Date: ${dateStr}${timeWindow ? ` (${timeWindow})` : ''}`,
    `📍 Venue: ${venueParts}`,
    `🤝 Organized by: ${camp.organizer}`
  ];

  if (camp.contactPhone) {
    lines.push(`📞 Contact: ${camp.contactPhone}`);
  }

  if (camp.description) {
    lines.push(`📝 Details: ${camp.description}`);
  }

  lines.push(`🔗 Register & View: ${url}`);
  return lines.join('\n');
};
