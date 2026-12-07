import React from 'react';
import ShareMenuButton from './ShareMenuButton';
import {
  buildBloodRequestShareText,
  getBloodRequestShareUrl
} from '../utils/shareBloodRequest';

export default function ShareRequestButton({ request, variant = 'card' }) {
  return (
    <ShareMenuButton
      title={`Urgent ${request?.bloodGroup || ''} Blood Needed - ${request?.hospitalName || ''}`}
      text={buildBloodRequestShareText(request)}
      url={getBloodRequestShareUrl(request)}
      detailsSuccessMessage="Blood request details copied!"
      linkSuccessMessage="Request link copied!"
      buttonTitle="Share Blood Request"
      variant={variant}
    />
  );
}
