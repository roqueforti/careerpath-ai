import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../data/repositories/modules_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';
import '../assessments/assessments_screen.dart';
import '../career_map/career_map_screen.dart';
import '../idp/idp_screen.dart';
import '../portfolio/portfolio_screen.dart';

/// Tab 2 combined hub: Switch between ASSESS and MAP without cluttering the bottom bar.
class ExploreHubScreen extends StatefulWidget {
  const ExploreHubScreen({
    super.key,
    required this.repo,
    required this.locale,
  });

  final ModulesRepository repo;
  final LocaleController locale;

  @override
  State<ExploreHubScreen> createState() => _ExploreHubScreenState();
}

class _ExploreHubScreenState extends State<ExploreHubScreen> {
  int _mode = 0;

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    return AtmosphericBackdrop(
      imageAsset: _mode == 0
          ? 'assets/images/stage-workbench-bg.jpg'
          : 'assets/images/bg-dial-studio.jpg',
      imageOpacity: 0.36,
      motif: _mode == 0 ? KutubMotif.crystal : KutubMotif.isobars,
      child: Column(
        children: [
          SafeArea(
            bottom: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 10, 16, 4),
              child: SegmentedButton<int>(
                segments: [
                  ButtonSegment(value: 0, label: Text('ASSESS · ${t('Asesmen', 'Assess')}')),
                  ButtonSegment(value: 1, label: Text('MAP · ${t('Karier', 'Map')}')),
                ],
                selected: {_mode},
                onSelectionChanged: (s) => setState(() => _mode = s.first),
              ),
            ),
          ),
          Expanded(
            child: _mode == 0
                ? AssessmentsHubScreen(repo: widget.repo, locale: widget.locale, embedded: true)
                : CareerMapScreen(repo: widget.repo, locale: widget.locale, embedded: true),
          ),
        ],
      ),
    );
  }
}

/// Tab 3 combined hub: Switch seamlessly between DEVELOP (IDP) and PROVE (Skill Passport).
class PlanAndProofHubScreen extends StatefulWidget {
  const PlanAndProofHubScreen({
    super.key,
    required this.repo,
    required this.locale,
  });

  final ModulesRepository repo;
  final LocaleController locale;

  @override
  State<PlanAndProofHubScreen> createState() => _PlanAndProofHubScreenState();
}

class _PlanAndProofHubScreenState extends State<PlanAndProofHubScreen> {
  int _mode = 0;

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    return AtmosphericBackdrop(
      imageAsset: _mode == 0
          ? 'assets/images/stage-mentor-bg.jpg'
          : 'assets/images/hero-careerpath-bg.jpg',
      imageOpacity: 0.36,
      motif: _mode == 0 ? KutubMotif.orbit : KutubMotif.prisms,
      child: Column(
        children: [
          SafeArea(
            bottom: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 10, 16, 4),
              child: SegmentedButton<int>(
                segments: [
                  ButtonSegment(value: 0, label: Text('DEVELOP · IDP')),
                  ButtonSegment(value: 1, label: Text('PROVE · ${t('Portofolio', 'Proof')}')),
                ],
                selected: {_mode},
                onSelectionChanged: (s) => setState(() => _mode = s.first),
              ),
            ),
          ),
          Expanded(
            child: _mode == 0
                ? IdpScreen(repo: widget.repo, locale: widget.locale)
                : PortfolioScreen(repo: widget.repo, locale: widget.locale),
          ),
        ],
      ),
    );
  }
}
