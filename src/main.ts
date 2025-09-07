import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as d3 from "d3";
import Swiper from 'swiper';
import { EffectCards } from 'swiper/modules'
import 'swiper/swiper-bundle.css';

gsap.registerPlugin(SplitText);
gsap.registerPlugin(ScrollTrigger);

interface SkillLink {
    source: string;
    target: string;
}

document.addEventListener("DOMContentLoaded", () => {
    renderSkillsets();

    // Re-render on resize (debounced)
    let resizeTimeout: number;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = window.setTimeout(() => {
            renderSkillsets();
        }, 200); // 200ms debounce
    });
});

/* ---------------- Skillsets Graph ---------------- */
function renderSkillsets() {
    interface SkillNode {
        id: string;
        group: number;
        level: number;
        x?: number;
        y?: number;
        vx?: number;
        vy?: number;
        fx?: number | null;
        fy?: number | null;
    }
    const skills: SkillNode[] = [
        { id: "HTML5", group: 1, level: 5 },
        { id: "CSS3", group: 1, level: 5 },
        { id: "Javascript", group: 1, level: 5 },
        { id: "TypeScript", group: 1, level: 5 },
        { id: "Vue.js", group: 3, level: 5 },
        { id: "React.js", group: 3, level: 4 },
        { id: "Angular.js", group: 3, level: 1 },
        { id: "Next.js", group: 4, level: 2 },
        { id: "Nuxt.js", group: 4, level: 3 },
        { id: "Node.js", group: 5, level: 5 },
        { id: "PostgreSQL", group: 6, level: 5 },
        { id: "Redis", group: 6, level: 3 },
        { id: "MySQL", group: 6, level: 2 },
        { id: "MongoDB", group: 6, level: 2 },
        { id: "Flutter", group: 7, level: 1 },
        { id: "Dart", group: 7, level: 1 },
        { id: "Golang", group: 8, level: 3 },
        { id: "GraphQL", group: 9, level: 4 },
        { id: "RestAPI", group: 9, level: 5 },
        { id: "SASS", group: 10, level: 5 },
        { id: "Bootstrap", group: 10, level: 3 },
        { id: "TailwindCSS", group: 10, level: 5 },
        { id: "Webpack", group: 11, level: 5 },
        { id: "Vite", group: 11, level: 4 },
        { id: "Gulp", group: 11, level: 3 },
    ];

    const links: SkillLink[] = [
        // Web fundamentals
        { source: "HTML5", target: "CSS3" },
        { source: "HTML5", target: "Javascript" },
        { source: "CSS3", target: "Javascript" },
        { source: "SASS", target: "CSS3" },
        { source: "Bootstrap", target: "CSS3" },
        { source: "TailwindCSS", target: "CSS3" },
        { source: "TypeScript", target: "Javascript" },
        { source: "TypeScript", target: "Vue.js" },
        { source: "TypeScript", target: "React.js" },
        { source: "TypeScript", target: "Angular.js" },
        { source: "TypeScript", target: "Next.js" },
        { source: "TypeScript", target: "Nuxt.js" },
        { source: "HTML5", target: "RestAPI" },
        { source: "RestAPI", target: "Golang" },
        { source: "RestAPI", target: "GraphQL" },
        { source: "RestAPI", target: "Node.js" },
        { source: "RestAPI", target: "Dart" },
        { source: "GraphQL", target: "Golang" },
        { source: "GraphQL", target: "Node.js" },
        { source: "Javascript", target: "Vue.js" },
        { source: "Javascript", target: "React.js" },
        { source: "React.js", target: "Next.js" },
        { source: "Vue.js", target: "Nuxt.js" },
        { source: "Javascript", target: "Node.js" },
        { source: "Node.js", target: "PostgreSQL" },
        { source: "Node.js", target: "Redis" },
        { source: "Node.js", target: "MySQL" },
        { source: "Node.js", target: "MongoDB" },
        { source: "Node.js", target: "TypeScript" },
        { source: "Flutter", target: "Dart" },
        { source: "Golang", target: "PostgreSQL" },
        { source: "Golang", target: "Redis" },
        { source: "Golang", target: "MySQL" },
        { source: "Vite", target: "Javascript" },
        { source: "Webpack", target: "Javascript" },
        { source: "Gulp", target: "Javascript" },
    ];

    const container = d3.select<HTMLElement, unknown>("#skillsets-graph");
    container.selectAll("*").remove();

    const width = container.node()?.clientWidth || 600;
    const height = window.innerHeight * 0.8;

    const svg = container
        .append("svg")
        .attr("width", width)
        .attr("height", height)

    const g = svg.append("g");

    const simulation = d3
        .forceSimulation<SkillNode>(skills)
        .force("link", d3.forceLink(links).id((d: any) => d.id).distance(100))
        .force("charge", d3.forceManyBody().strength(-300))
        .force("center", d3.forceCenter(width / 2, height / 2))
        .force("collision", d3.forceCollide<SkillNode>().radius((d) => getRadius(d) + 5));

    const link = g
        .append("g")
        .attr("stroke", "#111")
        .attr("stroke-opacity", 0.6)
        .selectAll("line")
        .data(links)
        .join("line")
        .attr("stroke-width", 1.5);

    const node = g
        .append("g")
        .selectAll("circle")
        .data(skills)
        .join("circle")
        .attr("r", (d) => getRadius(d))
        .attr("stroke", "#000")
        .attr("stroke-width", 2)
        .attr("fill", (d) => d3.schemeTableau10[d.group % 10])
        .style("cursor", "grab");

    (node as d3.Selection<SVGCircleElement, SkillNode, any, any>)
        .call(
            d3
                .drag<SVGCircleElement, SkillNode>()
                .on("start", (event, d) => {
                    if (!event.active) simulation.alphaTarget(0.3).restart();
                    d.fx = d.x;
                    d.fy = d.y;
                })
                .on("drag", (event, d) => {
                    d.fx = event.x;
                    d.fy = event.y;
                })
                .on("end", (event, d) => {
                    if (!event.active) simulation.alphaTarget(0);
                    d.fx = null;
                    d.fy = null;
                })
        );

    const labels = g
        .append("g")
        .selectAll("text")
        .data(skills)
        .join("text")
        .text((d) => d.id)
        .attr("font-size", (d) => getFontSize(d))
        .attr("font-weight", 600)
        .attr("text-anchor", "middle")
        .attr("dy", 4)
        .style("pointer-events", "none");

    function getFontSize(d: SkillNode): number {
        const r = getRadius(d);
        const maxWidth = r * 1.6; // allow text up to ~80% of diameter
        const ctx = document.createElement("canvas").getContext("2d")!;
        ctx.font = "600 16px Arimo, sans-serif";
        const textWidth = ctx.measureText(d.id).width;

        // shrink proportionally if text is wider than circle
        if (textWidth > maxWidth) {
            const scale = maxWidth / textWidth;
            return Math.max(8, Math.floor(16 * scale));
        }
        return 16;
    }

    simulation.on("tick", () => {
        // Keep inside bounds
        skills.forEach((d) => {
            const r = getRadius(d);
            const stroke = 2; // matches .attr("stroke-width", 2)
            d.x = Math.max(r + stroke, Math.min(width - r - stroke, d.x ?? 0));
            d.y = Math.max(r + stroke, Math.min(height - r - stroke, d.y ?? 0));
        });

        link
            .attr("x1", (d: any) => d.source.x)
            .attr("y1", (d: any) => d.source.y)
            .attr("x2", (d: any) => d.target.x)
            .attr("y2", (d: any) => d.target.y);

        node.attr("cx", (d: any) => d.x).attr("cy", (d: any) => d.y);
        labels.attr("x", (d: any) => d.x).attr("y", (d: any) => d.y);
    });

    function getRadius(d: SkillNode): number {
        switch (d.level) {
            case 5: return 50;
            case 4: return 40;
            case 3: return 30;
            case 2: return 25;
            default: return 20;
        }
    }
}

new Swiper('.focus-list-wrapper', {
    modules: [EffectCards],
    effect: 'cards',
    grabCursor: true,
    centeredSlides: true,
    slidesPerView: 'auto',
    loop: true,
});
function animateFromDirection(selector: string, x = 0, y = 0, delay = 0) {
    gsap.utils.toArray<HTMLElement>(selector).forEach((elem) => {
        gsap.from(elem, {
            x,
            y,
            opacity: 0,
            duration: 1.1,
            ease: 'power3.out',
            delay,
            scrollTrigger: {
                trigger: elem,
                start: 'top 90%',
                toggleActions: 'play none none none',
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    animateFromDirection('.animate-from-left', -60, 0);
    animateFromDirection('.animate-from-right', 60, 0);
    animateFromDirection('.animate-from-top', 0, -60);
    animateFromDirection('.animate-from-bottom', 0, 60);
});