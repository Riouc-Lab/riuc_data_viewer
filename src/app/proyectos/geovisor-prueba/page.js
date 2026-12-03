import GeoVisor from "../../../components/maps/GeoVisor";
import { geovisorPrueba } from "../../../utils/geovisores/geovisorPrueba";

export default function GeovisorPrueba() {
    return <GeoVisor config={geovisorPrueba} />;
}