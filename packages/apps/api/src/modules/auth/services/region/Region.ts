import { ClientRegion } from '@omni/contracts/auth/domain';
import { lookup } from 'geoip-country';

export default class RegionService{
    locate(ip: string): ClientRegion{
        return { country: lookup(ip)?.country ?? null };
    }
}
