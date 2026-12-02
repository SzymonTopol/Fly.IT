import { useEffect, type RefObject } from 'react';
import { CAPITAL_COORDS, type CountryId } from '../../data/worldData.ts';
import { useUserStore } from '../../store/useUserStore.ts';

interface DiscoveredMapHighlightProps {
  svgRef: RefObject<SVGSVGElement | null>;
}

const ALL_COUNTRIES = Object.keys(CAPITAL_COORDS) as CountryId[];

const DISCOVERED_COUNTRY_FILL = '#0284c7';
const HOME_COUNTRY_FILL = '#0d9488';

function extractOuterPerimeter(d: string): string {
  const secondMoveIndex = d.indexOf('M', 1);
  return secondMoveIndex === -1 ? d : d.slice(0, secondMoveIndex).trim();
}

export function DiscoveredMapHighlight({ svgRef }: DiscoveredMapHighlightProps) {
  const homeCountry = useUserStore((state) => state.homeCountry);
  const discoveredCountries = useUserStore((state) => state.discoveredCountries);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const discoveredSet = new Set(discoveredCountries);

    ALL_COUNTRIES.forEach((code) => {
      const countryGroup = svg.querySelector<SVGGElement>(`#${code}`);
      if (!countryGroup || !countryGroup.parentNode) return;

      const fillLayerId = `${code}_F`;
      let fillGroup = svg.querySelector<SVGGElement>(`#${fillLayerId}`);

      const isDiscovered = discoveredSet.has(code);
      const isHome = code === homeCountry;

      if (!isDiscovered && !isHome) {
        if (fillGroup) fillGroup.style.display = 'none';
        return;
      }

      if (!fillGroup) {
        fillGroup = countryGroup.cloneNode(true) as SVGGElement;
        fillGroup.id = fillLayerId;
        fillGroup.style.pointerEvents = 'none';

        fillGroup.querySelectorAll<SVGPathElement>('path').forEach((path) => {
          const rawD = path.getAttribute('d');
          if (rawD) {
            path.setAttribute('d', extractOuterPerimeter(rawD));
          }
          path.removeAttribute('stroke');
        });

        countryGroup.parentNode.insertBefore(fillGroup, countryGroup);
      }

      const targetFill = isDiscovered ? DISCOVERED_COUNTRY_FILL : HOME_COUNTRY_FILL;
      fillGroup.style.display = 'inline';
      fillGroup.querySelectorAll<SVGPathElement>('path').forEach((path) => {
        path.style.fill = targetFill;
      });
    });
  }, [svgRef, discoveredCountries, homeCountry]);

  return null;
}