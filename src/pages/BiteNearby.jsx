import React from 'react';
import BiteLayout from '../components/social/BiteLayout';
import NearbyVendors from '../components/location/NearbyVendors';

const BiteNearby = () => {
    return (
        <BiteLayout currentPage="nearby">
            <NearbyVendors />
        </BiteLayout>
    );
};

export default BiteNearby;