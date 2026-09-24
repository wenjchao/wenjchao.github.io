Original research article

# An effective method for modeling highly correlated interaction models with applications in Alzheimer’s disease analysis

© The Author(s) 2026

Article reuse guidelines: sagepub.com/journals-permissions

DOI: 10.1177/09622802261457286

Shun Yu, Yujie Gai and Yuehan Yang

## Abstract

Interactions and correlations among features are essential in biology, as well as in other fields. This article introduces a novel approach for linear interaction models characterized by complex correlation structures. By integrating local linear approximation and Laplacian smoothing penalty with l1 or l1 and l2 penalties, our methods effectively estimate and predict highly correlated interaction models. Theoretical analysis confirms that both methods converge to an oracle solution within two iterations, demonstrating a rapid convergence rate. In simulation studies, our proposed methods outperform existing techniques in terms of prediction accuracy, estimation precision, and variable selection. When applied to protein microarray data for Alzheimer’s disease analysis, they reveal substantial main and interaction effects with notably lower prediction errors. This highlights the potential of our methods as powerful tools for analyzing linear interaction models with intricate correlations, applicable across a wide range of biological research and other fields.

## Keywords

Interaction terms, main effects, biology problem, correlated effects

Received: 31 May 2025; accepted: 22 May 2026

## 1 Introduction

Interaction linear models provide a more comprehensive and in-depth analytical perspective for various fields including marketing, medical research, environmental science, and engineering technology. These models help reveal complex relationships between multiple factors.1,2 Given a response vector y ∈ ℝn and a data matrix X = (X1, X2, …, Xp) ∈ ℝn×p, we consider a linear interaction model of the form:

$$y = \sum\_i \beta\_i X\_i + \sum\_{1\le j<k\le p} \gamma\_{jk} X\_j X\_k + \varepsilon,$$

(1)

where ε is the vector of random errors, and the terms ∑i βiXi and ∑1≤j<k≤p γjkXjXk represent the main effects and interactions effects, respectively. For notational simplicity, we can rewrite the model as follows:

\(\sum\_i \beta\_i X\_i \quad \text{and} \quad \sum\_{1\le j<k\le p} \gamma\_{jk} X\_j X\_k\)

$$y = X\beta + W\gamma + \varepsilon,$$

(2)

1 School of Statistics and Mathematics, Central University of Finance and Economics, Beijing, China

\*S.Y. and Y.G. contributed equally to this work.

Corresponding author: Yuehan Yang, School of Statistics and Mathematics, Central University of Finance and Economics, Beijing 102206, China. Email: yyh@cufe.edu.cn

where W captures the interaction terms. To address this problem, loss functions with regularization for both variable selection and model estimation are often applied. Let fλ(β, γ) denote the penalty function, where λ represents the regularization parameter. Common sparsity regularization methods like Lasso3 where fλ(β, γ) = λ‖β‖1 + λ‖γ‖1, help solve the problem. However, for interaction models, especially when p is large, directly applying variable selection ensures the sparsity but often fails to distinguish effectively between main effects and interaction effects.

\(f\_\lambda(\beta,\gamma) = \lambda\lVert\beta\rVert\_1 + \lambda\lVert\gamma\rVert\_1,\)

A growing body of research addresses this issue in interaction models,4–6 leading to the development of various regularization techniques. For example, Hao et al.7 used forward selection to ensure the inclusion of main effects while controlling the model’s interaction effects. Other efficient algorithms, such as the regularized path algorithm with marginal principle (RAMP)8 and the group-lasso interaction network (glinternet),9 offered interpretable solutions for larger datasets. Recent work by Lu and Yu10 and Wang et al.11 proposed leveraging the matrix structure of interaction terms, combined with the ADMM algorithm, to solve high-dimensional quadratic regression problems. We introduce two key methods, hierNet5 and framework for modeling interactions with a convex penalty (FAMILY)12 in the following.

The hierNet modifies lasso by adding convex constraints to fit a hierarchical interaction model, where the penalty equation is as follows,

$$\begin{aligned} f\_\lambda(\beta,\gamma) &= \lambda(\beta^+ + \beta^-) + \lambda\lVert\gamma\rVert\_1, \\ \text{s.t. } \lVert\gamma\_j\rVert\_1 &\le \beta\_j^+ + \beta\_j^-,\quad \beta\_j^+ \ge 0,\quad \beta\_j^- \ge 0. \end{aligned}$$

Here, β is replaced by two vectors β+ and β−, and the constraint ‖γj‖1 ⩽ βj+ + βj− predicts the number of interactions that may be constituted by the variable Xj based on the importance of the variable Xj as a main effect. On the other hand, the FAMILY introduces a convex penalty for modeling interactions and one of the best-performing variants is FAMILY.12, defined as:

\(\lVert\gamma\_j\rVert\_1 \le \beta\_j^+ + \beta\_j^-\)

$$f\_\lambda(\beta,\gamma) = \lambda\_1\lVert\beta\rVert\_2 + \lambda\_2\lVert\gamma\rVert\_1.$$

(3)

This equation ensures that an interaction can only have a non-zero coefficient if both corresponding main effects are non-zero.

In contrast to the above studies, this article considers models with more complex correlative structures, extending interaction models to explore additional associations between main effects in the presence of interactions, which are common in fields like gene regulation.13,14 For example, hypotension is a multifactorial condition where variations in genes such as AGT (encoding angiotensinogen) and ACE (encoding angiotensin-converting enzyme) interact to regulate blood pressure.15,16 Addressing inter-gene interactions in the presence of multicollinearity presents challenges, such as high data dimensionality, complex interactions, and computational complexity. Overcoming these challenges calls for the use of specific, advanced statistical methods.

In this article, we propose a novel algorithm for handling highly correlated interaction models, combining a local linear approximation (LLA) and a Laplacian smoothing penalty (LSP) with l1 or a combination of l1 and l2 penalty, short as HCIM-LL1 and HCIM-LL12, respectively, and we also propose a framework for penalized regularization of the interaction terms on this basis. We use the Laplacian smoothing penalty to deal with the problem of correlation between main effects while using l1 or l1 + l2 regularization to keep the interaction terms sparse and deal with their correlation. The main contributions of this article are as follows:

• Effectively dealing with variable selection and parameter estimation in highly correlated interaction models: The proposed method efficiently addresses the challenges posed by complex correlations, particularly in highly correlated variables. It provides clearer differentiation between main effects and interaction effects, which is critical for interpreting intricate variable interactions. Moreover, the method achieves convergence to an optimal solution in just two iterations, highlighting its strong algorithmic performance.

• Enhanced estimation performance: Our approach demonstrates enhanced estimation performance, surpassing other methods in prediction accuracy, estimation, and variable selection, particularly in high-dimensional settings with multicollinearity. Its robustness in high-noise conditions highlights its reliability across a range of signal-to-noise ratios. By effectively handling interactions and correlations among features, our method provides a valuable tool for researchers seeking accurate insights from intricate datasets.

• Broad applicability in practical problems: The proposed method offers a flexible framework that can be tailored to accommodate various combinations of penalty terms, adapting to the specific characteristics of the data. For instance, when handling interaction terms, the penalty structure can be adjusted based on the dimensionality and correlation features, ensuring stable performance across diverse scenarios. This approach introduces a novel perspective for tackling multifactor interactions in real-world problems and holds significant potential for broad application.

The structure of the article is as follows: Section 2 introduces the proposed algorithm. Section 3 discusses its theoretical properties. Sections 4 and 5 present numerical simulations and applications, respectively. We conclude in Section 6. Technical details are provided in the supplemental material.

## 2 Modeling interactions

To address the correlation structure among predictor variables, we propose a new method for modeling highly correlated interaction models, combining LLA and Laplacian shrinkage penalty (HCIM-LL), derived from the Laplacian matrix of an undirected weighted graph. The loss function is defined as

$$(\beta,\gamma) = \arg\min\_{(\beta,\gamma)} \frac{1}{2n}\lVert y - X\beta - W\gamma\rVert^2 + f\_\lambda(\beta,\gamma),$$

$$f\_\lambda(\beta,\gamma) = \lambda\_1 \sum\_j w\_j(|\beta\_j|) + \frac{1}{2}\lambda\_2 \sum\_{1\le j<j'\le p} |a\_{jj'}|(\beta\_j - s\_{jj'}\beta\_{j'})^2 + \lambda\_3 \sum\_k (|\gamma\_k|).$$

(4)

A natural strategy would be to apply the Laplacian smoothing penalty globally to model (1). However, due to the complexity introduced by interaction terms, that is, W, this can lead to computational challenges. Thus, we propose a selective application of penalty terms for the interaction structure W, replacing the Laplacian smoothing penalty with a simpler l1 penalty to enhance computational feasibility, denoted as HCIM-LL1. The Laplacian smoothing penalty is primarily designed to capture correlations among the main effects X, enhancing variable selection and coefficient estimation accuracy. Meanwhile, the l1 penalty helps enforce sparsity in the interaction effects W in high-dimensional cases.

In (4), wj is iteratively updated, ajj′ measures the correlation between Xj and Xj′, and sjj′ = sign(ajj′) denotes the sign of this correlation. The penalty βj − sjj′βj′ drives shrinkage toward zero when ajj′ ≠ 0. On the other hand, the LLA algorithm, proposed by Fan et al.,17 is widely used in folded concave regularization. It has been shown to converge to the oracle solution within two iterations, ensuring an efficient convergence rate. By integrating the Laplacian Smoothing Penalty with this approximation algorithm, the procedure proceeds as follows:

\(s\_{jj'} = \operatorname{sign}(a\_{jj'})\)

Step 1: Initialize weights. Lasso is used to obtain an initial estimate β̂[0], leading to the following initial weights:

$$\hat{w}^{[0]} = \left(p'\_{\lambda\_1}(|\beta\_1^{[0]}|), \ldots, p'\_{\lambda\_1}(|\beta\_p^{[0]}|)\right),$$

where p′λ1(t) = λ1I{t≤λ1} + (aλ1 − t)+/(a − 1)I{t>λ1}, the SCAD penalty with a = 3.7.18 Step 2: Iteratively update weights and coefficients until convergence. The β estimates and weights are updated by:

\(p'\_{\lambda\_1}(t) = \lambda\_1 I\_{\{t \le \lambda\_1\}} + (a\lambda\_1 - t)\_+/(a - 1)I\_{\{t > \lambda\_1\}}\)

$$\begin{aligned}\hat{\beta}^{[m]} &= \arg\min\_{\beta} \frac{1}{2n}\|y - X\beta - W\hat{\gamma}^{[m-1]}\|\_2^2 + \lambda\_1 \sum\_j \hat{w}^{[m-1]}|\beta\_j| + \frac{1}{2}\lambda\_2 \\ &\quad \sum\_{1 \le j < j' \le p}|a\_{jj'}|(\beta\_j - s\_{jj'}\beta\_{j'})^2 + \lambda\_3 \sum\_k |\hat{\gamma}\_k^{[m-1]}|,\end{aligned}$$

$$\hat{w}^{[m]} = \left(p'\_{\lambda\_1}(|\beta\_1^{[m]}|), \ldots, p'\_{\lambda\_1}(|\beta\_p^{[m]}|)\right).$$

We update each γk by:

$$\gamma\_k^{[m]} = S\left(\frac{W\_k^T(y - \hat{y}\_{-k}^{[m]})}{n}, \lambda\_3\right), \quad \text{where } \hat{y}\_{-k}^{[m]} = X\hat{\beta}^{[m]} + W\_{-k}\gamma\_{-k}^{[m]},$$

$$S(\alpha, \varsigma) = \operatorname{sign}(\alpha)(|\alpha| - \varsigma)\_+ = \begin{cases}\alpha - \varsigma & \text{if } \alpha > 0 \text{ and } |\alpha| > \varsigma,\\ \alpha + \varsigma & \text{if } \alpha < 0 \text{ and } |\alpha| > \varsigma,\\ 0 & \text{if } |\alpha| < \varsigma.\end{cases}$$

To address correlated interactions, we also consider employing an l1 + l2 penalty instead of l1 for the interaction term, denoted as HCIM-LL12, in equation (4), expressed as:

$$f\_{\lambda}(\beta, \gamma) = \lambda\_1 \sum\_j w\_j|\beta\_j| + \frac{1}{2}\lambda\_2 \sum\_{1 \le j < j' \le p}|a\_{jj'}|(\beta\_j - s\_{jj'}\beta\_{j'})^2 + \alpha\lambda\_3 \sum\_k |\gamma\_k| + \frac{(1 - \alpha)\lambda\_3}{2}\sum\_k |\gamma\_k|^2$$

(5)

where α adjusts the regularization term’s weight. This combined l1 + l2 penalty is better suited for high-dimensional data and correlated variables, keeping the model complexity manageable. We further compare the Laplacian smoothing penalty with l2-related methods, such as the elastic net,19 for handling correlated covariates and achieving high estimation accuracy. Assuming Xj and Xj′ are conditionally dependent and belong to the same group, if Xj and Xj′ are grouped, both ajk and aj′k are either zero or non-zero.

Proposition 1. Let β̂ be the solution to the algorithm, and let β̂en be the elastic net solution. Then:

$$|\hat{\beta}\_j - \hat{\beta}\_{j'}| = \frac{|(X\_j - X\_{j'})^T z\_{jj'}|}{1 + X\_j^T X\_{j'} + |\lambda\_2(\sum\_{k \ne j}|a\_{kj}| + a\_{jj'})|},$$

where zjj′ = y − ∑k≠j,j′ Xkβk − Wγ, and

\(z\_{jj'} = y - \sum\_{k \ne j,j'} X\_k\beta\_k - W\gamma\)

$$|\hat{\beta}\_j^{en} - \hat{\beta}\_{j'}^{en}| = \frac{|(X\_j - X\_{j'})^T z\_{jj'}^{en}|}{1 + X\_j^T X\_{j'} + \lambda\_2}.$$

In Proposition 1, ∑k≠j |ajk| quantifies the correlation between Xj and Xj′. When variables exhibit high correlations, our method surpasses the elastic net, as the shrinkage induced by the Laplacian smoothing penalty is generally more pronounced. In such cases, the Laplacian smoothing penalty promotes greater shrinkage, leading to more accurate coefficient estimation. Originally introduced by Chung,20 the Laplacian quadratic penalty has attracted significant recent attention, with works like Huang et al.,21 who combined it with concave penalties, and Xia et al.,22 who developed sparse Laplacian shrinkage using graphical lasso estimators. In the context of interaction models, our method offers efficient and accurate solutions for addressing high-dimensional challenges posed by interactions.

\(\sum\_{k\ne j}|a\_{jk}|\)

## 3 Theoretical results

In this section, we provide the theoretical properties of the proposed algorithm. Among p covariates, assume there are q main effect covariates associated with the model, where q is much smaller than p and n. The true support set is denoted as S = {j | βj ≠ 0}, with |S| = q. We express X and β in the split form as X = (XS, XSc) and β = (βST, βSTc)T. The covariate matrix X is centered and normalized such that XTX/n = I, and the noise term ε is i.i.d. sub-Gaussian (σ) for some fixed constant σ > 0, that is, E[exp(tεi2)] ≤ exp(σ2t2/2). Given that the oracle knows the true support set, we define the oracle estimator as:

\(S=\{j\mid \beta\_j\ne 0\},\ \text{with } |S|=q.\)

\(X=(X\_S,X\_{S^c})\quad \text{and}\quad \beta=(\beta\_S^T,\beta\_{S^c}^T)^T.\)

\(X^T X/n=I,\quad E[\exp(t\varepsilon\_i^2)]\le \exp(\sigma^2t^2/2).\)

where ∇j ℓ(β̂oracle) = 0 for all j ∈ S, and ℓ(β) is a convex loss function, with ∇j representing the subgradient of the j-th element of β. Note that the algorithm is initialized using Lasso, and to ensure control over the upper bound of the l2 norm error of β̂lasso, we impose the following restricted eigenvalue condition. This condition plays a critical role in establishing the theoretical guarantees for the convergence and accuracy of the Lasso initialization in high-dimensional settings.

$$\hat\beta^{\mathrm{oracle}}=(\hat\beta\_S^{\mathrm{oracle}},0)=\arg\min\_{\beta:\beta\_{S^c}=0}\ell\_n(\beta),$$

\(\nabla\_j\ell(\hat\beta^{\mathrm{oracle}})=0\quad \text{for all } j\in S,\)

Assumption 1. Restricted eigenvalue condition, which states that for a positive constant κ, holds for all v ∈ G(S) where G(S) = {v ∈ Rp : ‖vSc‖1 ⩽ 3‖vS‖1}.

$$v^T\{X^T X/n\}v\ge \kappa\lVert v\rVert\_2^2,$$

\(G(S)=\{v\in\mathbb{R}^p:\lVert v\_{S^c}\rVert\_1\le 3\lVert v\_S\rVert\_1\}.\)

Under Assumption 1, the Lasso estimator β̂lasso satisfies the following bound established by Bickel et al.,23 van de Geer and Bühlmann,24 and Negahban et al.25

$$\lVert\hat\beta^{\mathrm{lasso}}-\beta\rVert\_2\le \frac{4}{\kappa}\sqrt{q}\lambda\_{\mathrm{lasso}}.$$

(6)

Remark 1. Assumption 1 is a technical condition on the design matrix and is consistent with the designs considered in this article. In the simulation study described in Section 4, the covariates follow multivariate normal distributions with well-behaved covariance matrices, and the true coefficient vectors are sparse with non-zero entries of moderate size on relatively small supports, a standard setting in which restricted eigenvalue type conditions are expected to hold with high probability. In the protein microarray application of Section 5, the analysis is conducted on a screened and standardized set of protein expression measurements, and empirical covariance matrices computed for the selected predictors have eigenvalues in a moderate range and do not display near singularity. These numerical diagnostics indicate that Assumption 1 is a reasonable working condition for both the simulation study and the AD data analysis.

We first provide the convergence property for the proposed method.

Theorem 1. Assume Assumption 1 holds. Suppose the minimal signal strength of β, that is, ‖βS‖min > (a + 1)λ1, with the tuning parameter set as λ1 ≥ 4√qλlasso/κ. Then, with probability at least 1 − δ0 − δ1 − δ2, the estimator β̂lasso converges to β̂oracle after two iterations, where:

\(\lVert\beta\_S\rVert\_{\min}>(a+1)\lambda\_1,\quad \lambda\_1\ge 4\sqrt{q}\lambda\_{\mathrm{lasso}}/\kappa.\)

$$\delta\_0=2p\exp\left(-\frac{n\lambda\_{lasso}}{2M\sigma^2}\right),$$

$$\delta\_1=2(p-q)\exp\left(-\frac{n^2\lambda\_1^2}{2M\sigma^2}\right),$$

$$\delta\_2=2q\exp\left(-\frac{(\lVert\beta\_S\rVert\_{\min}-\lambda\_1)^2}{2\sigma^2\lambda\_{\max}}\right),$$

with λmax = max{XS diag((XSTXS + λ2LS)−2)XST}, and M = max(j) ‖XT(j)(I − XS(XSTXS + λ2LS)−1XST)‖22.

\(\lambda\_{\max}=\max\{X\_S\operatorname{diag}((X\_S^T X\_S+\lambda\_2L\_S)^{-2})X\_S^T\},\)

\(M=\max\_{(j)}\lVert X\_{(j)}^T(I-X\_S(X\_S^T X\_S+\lambda\_2L\_S)^{-1}X\_S^T)\rVert\_{l\_2}^2.\)

The main conditional restrictions of Theorem 1 and the tuning parameters are primarily established for fold-concave penalized problems, as outlined by Fan et al.26 To bound ‖β̂lasso − β‖max in accordance with (6) with a probability of at least 1−δ0, we adopt the setting λ1 ≥ (4√qλlasso)/κ. This result indicates that if we initialize the algorithm with zero, then p′λ1(0) = λ1 = λlasso, allowing the oracle estimator to be achieved within two additional iterations with high probability. We subsequently provide the upper bound for the l2 norm error of the proposed estimator.

Theorem 2. Under the same assumptions of Theorem 1, set λ3 = 4σ√log p(p − 1)/2/n. The following error bounds for the estimate hold:

\(p'\_{\lambda\_1}(0)=\lambda\_1=\lambda\_{lasso}\)

\(\lambda\_3=4\sigma\sqrt{\log p(p-1)/2/n}.\)

$$P(\lVert\hat{\beta}-\beta\rVert\_2^2\ge\delta)\le o(\exp(-n\delta^2)),$$

$$P(\lVert\hat{\gamma}-\gamma\rVert\_2^2\ge\delta)\le o(\exp(-n\delta^2)).$$

Theorem 2 establishes that under mild assumptions, the estimators of both the main and interaction effects result in an upper bound on the estimation error. Specifically, this upper bound ensures that the deviation between the estimated coefficients and the true values remains controlled even in the presence of high-dimensional and highly correlated data. The fact that both the main and interaction effects are jointly bounded demonstrates the capability of the algorithm to maintain accurate parameter estimation when dealing with multifactorial interactions.

Remark 2. The proposed estimator and its theoretical analysis are formulated for high-dimensional problems. The regularity conditions do not impose p < n or the invertibility of the empirical covariance matrix, and the optimization algorithm itself relies only on coordinate-wise updates and soft-thresholding, which remain well defined when the number of candidate main and interaction effects exceeds the sample size. In high-dimensional applications with many correlated predictors, the combination of hierarchical sparsity and Laplacian smoothing is expected to be particularly beneficial, as it stabilizes the estimation of related coefficients and mitigates the instability typically observed for unstructured sparse methods.

## 4 Simulations

In this section, we present numerical simulations comparing the performance of our proposed methods, HCIM-LL1 and HCIM-LL12, against several existing approaches, including the Lasso,3 Adaptive Lasso (Alasso),27 Elastic Net,19 hierNet,5 FAMILY.12, the RAMP,8 and local linear approximation with Laplacian smoothing penalty (LLA-LSP).28 For implementation, we use the R glmnet package for Lasso, Alasso, and Elastic Net, the R hierNet package for hierNet, and the R RAMP package for RAMP. Simulations are conducted 100 times for each method. We consider the following linear interaction model:

$$y=\sum\_i\beta\_iX\_i+\sum\_{1\le j<k\le p}\gamma\_{jk}X\_jX\_k+\varepsilon,$$

where ε ∼ N(0, σ2) with σ a positive constant. The covariate vector X is generated as follows. We first draw an auxiliary vector X∗ ∼ N(0, Σ), where Σ has an autoregressive structure (Σ)jk = ρ|j−k| with a fixed correlation parameter ρ = 0 (so that Σ reduces to the identity matrix and the coordinates of X∗ are independent). To mimic a cluster of highly correlated predictors and induce strong local multicollinearity, we then replace the first coordinate by a linear combination of its neighbors,

\(\varepsilon \sim N(0, \sigma^2)\)

\(X^\* \sim N(0,\Sigma),\quad (\Sigma)\_{jk}=\rho^{|j-k|},\quad \rho=0\)

$$X\_1 = \frac{7}{8}X\_2^\* + \frac{3}{8}X\_3^\* + \frac{1}{8}X\_4^\* + \frac{1}{8}X\_5^\* + \frac{1}{8}X\_6^\* + \frac{1}{8}X\_7^\* + \frac{1}{8}e$$

\(e \sim N(0,1),\quad X\_j=X\_j^\*\text{ for }j\ge 2\)

where e ∼ N(0, 1), and set Xj = Xj∗ for j ≥ 2. The true values of β1, …, β5 are set to 3, while the remaining main-effect coefficients are set to zero. Two scenarios are considered:

Scenario 1: The interaction variables are all relevant to X1, where γ12 = γ13 = γ14 = γ15 = 5. We examine two dimensional settings: (a) (p, n) = (50, 100) and (b) (p, n) = (100, 200).

\(\gamma\_{12}=\gamma\_{13}=\gamma\_{14}=\gamma\_{15}=5\)

Scenario 2: The interaction variables are irrelevant to X1, where γ23 = γ34 = γ45 = γ25 = 5. The same dimensional settings (a) (p, n) = (50, 100) and (b) (p, n) = (100, 200) are used.

\(\gamma\_{23}=\gamma\_{34}=\gamma\_{45}=\gamma\_{25}=5\)

Additionally, for Scenario 1(a), we vary the noise level σ = (1, 1.5, 2, 2.5) to assess robustness under different signal-to-noise conditions. For all methods, tuning parameters are selected via cross-validation. The performance metrics are evaluated based on the following criteria:

• l1 − norm: |β − β̂|1 + |γ − γ̂|1.

\(|\beta-\hat{\beta}|\_1+|\gamma-\hat{\gamma}|\_1\)

• l2 − norm: (|β − β̂|22 + |γ − γ̂|22)1/2.

\((|\beta-\hat{\beta}|\_2^2+|\gamma-\hat{\gamma}|\_2^2)^{1/2}\)

• NZ: The number of non-zero estimate

$$|j\in\{1,2,\ldots,p\}:\hat{\beta}\_j\ne0|+|j\in\{(1,2),(1,3),\ldots,(p-1,p)\}:\hat{\gamma}\_j\ne0|$$

• FPR: False positive rate

$$\frac{|i\in\{1,2,\ldots,p\}:\hat{\beta}\_i\ne0\text{ and }\beta\_i=0|+|j\in\{(1,2),(1,3),\ldots,(p-1,p)\}:\hat{\gamma}\_j\ne0\text{ and }\gamma\_j=0|}{|i\in\{1,2,\ldots,p\}:\beta\_i=0|+|j\in\{(1,2),(1,3),\ldots,(p-1,p)\}:\gamma\_j=0|}$$

• TPR: True positive rate

$$\frac{|i \in \{1,2,\ldots,p\}: \hat{\beta}\_i \ne 0 \text{ and } \beta\_i \ne 0| + |j \in \{(1,2),(1,3),\ldots,(p-1,p)\}: \hat{\gamma}\_j \ne 0 \text{ and } \gamma\_j \ne 0|}{|i \in \{1,2,\ldots,p\}: \beta\_i \ne 0| + |j \in \{(1,2),(1,3),\ldots,(p-1,p)\}: \gamma\_j \ne 0|}$$

Table 1. Performance comparison under Scenario 1.

| Method | l₂-norm | l₁-norm | NZ | FPR | TPR |
| --- | --- | --- | --- | --- | --- |
| (a) (p,n) = (50,100) | | | | | |
| --- | --- | --- | --- | --- | --- |
| HCIM-LL1 | 0.834(0.265) | 3.312(0.922) | 40.36(5.586) | 0.025(0.004) | 1(0) |
| HCIM-LL12 | 0.88(0.226) | 3.79(0.775) | 51.23(5.756) | 0.033(0.005) | 1(0) |
| LLA-LSP | 1.014(0.726) | 3.559(1.73) | 45.13(5.858) | 0.029(0.005) | 0.998(0.016) |
| Lasso | 4.031(0.943) | 12.25(2.838) | 53.98(11.462) | 0.036(0.009) | 0.959(0.054) |
| Alasso | 4.776(0.353) | 9.864(0.956) | 8.17(0.378) | 0(0) | 0.892(0.019) |
| Elastic Net | 3.498(0.984) | 11.107(2.869) | 55.3(11.657) | 0.037(0.009) | 0.973(0.048) |
| hierNet | 7.798(0.54) | 24.522(2.926) | 70.36(11.875) | 0.049(0.009) | 0.884(0.022) |
| FAMILY.12 | 7.925(0.589) | 45.826(3.797) | 80.49(4.301) | 0.056(0.003) | 0.998(0.016) |
| RAMP | 7.55(1.048) | 18.162(3.808) | 7.46(1.259) | 0.001(0.001) | 0.738(0.109) |
| (b) (p,n) = (100,200) | | | | | |
| HCIM-LL1 | 1.005(0.193) | 2.793(0.579) | 9.29(0.574) | 0(0) | 1(0) |
| HCIM-LL12 | 0.548(0.14) | 1.689(0.438) | 24.51(4.253) | 0.003(0.001) | 1(0) |
| LLA-LSP | 2.573(1.441) | 5.301(2.801) | 14.19(5.293) | 0.001(0.001) | 0.984(0.039) |
| Lasso | 3.122(0.944) | 8.992(2.188) | 69.38(17.155) | 0.012(0.003) | 0.993(0.027) |
| Alasso | 4.611(0.281) | 9.303(0.648) | 8.13(0.338) | 0(0) | 0.898(0.03) |
| Elastic Net | 2.501(0.553) | 7.599(1.384) | 71.73(17.142) | 0.012(0.003) | 1(0) |
| hierNet | 7.007(0.44) | 22.347(2.226) | 160.27(19.47) | 0.03(0.004) | 0.888(0.011) |
| FAMILY.12 | 7.249(0.433) | 50.209(3.813) | 126.57(3.878) | 0.023(0.001) | 1(0) |
| RAMP | 7.477(0.113) | 20.198(0.783) | 11.07(0.977) | 0.001(0) | 0.778(0) |

Table 2. Performance comparison under Scenario 2.

| Method | l₂-norm | l₁-norm | NZ | FPR | TPR |
| --- | --- | --- | --- | --- | --- |
| (a) (p,n) = (50,100) | | | | | |
| --- | --- | --- | --- | --- | --- |
| HCIM-LL1 | 0.988(0.286) | 3.357(0.934) | 32.31(5.045) | 0.018(0.004) | 1(0) |
| HCIM-LL12 | 1.098(0.296) | 5.975(1.138) | 86.75(5.054) | 0.061(0.004) | 1(0) |
| LLA-LSP | 0.989(0.821) | 3.507(1.904) | 43.72(5.746) | 0.027(0.005) | 0.998(0.016) |
| Lasso | 4.22(1.032) | 14.04(3.708) | 63.83(15.041) | 0.044(0.012) | 0.953(0.055) |
| Alasso | 4.316(0.927) | 8.724(1.881) | 8.37(0.485) | 0(0) | 0.912(0.045) |
| Elastic Net | 3.604(0.981) | 12.727(3.394) | 67.29(13.496) | 0.046(0.011) | 0.977(0.045) |
| hierNet | 4.581(1.234) | 18.875(6.977) | 95.6(13.73) | 0.068(0.011) | 0.998(0.016) |
| FAMILY.12 | 9.447(0.583) | 51.286(3.451) | 76.22(4.38) | 0.053(0.003) | 0.989(0.046) |
| RAMP | 11.534(1.755) | 33.424(6.461) | 5.51(2.754) | 0.001(0.001) | 0.417(0.214) |
| (b) (p,n) = (100,200) | | | | | |
| HCIM-LL1 | 0.794(0.195) | 2.421(0.647) | 21.25(5.054) | 0.002(0.001) | 1(0) |
| HCIM-LL12 | 1.000(0.189) | 3.975(0.787) | 43.41(5.618) | 0.007(0.001) | 1(0) |
| LLA-LSP | 2.584(1.442) | 5.371(2.845) | 15.16(6.556) | 0.001(0.001) | 0.982(0.041) |
| Lasso | 2.836(0.838) | 9.405(2.133) | 92.85(29.069) | 0.017(0.006) | 0.998(0.016) |
| Alasso | 3.708(1.056) | 7.368(2.027) | 8.58(0.496) | 0(0) | 0.946(0.056) |
| Elastic Net | 2.627(0.68) | 9.217(1.943) | 96.25(29.742) | 0.017(0.006) | 1(0) |
| hierNet | 3.65(0.313) | 11.724(1.27) | 111.7(20.45) | 0.02(0.004) | 0.999(0.011) |
| FAMILY.12 | 8.164(0.334) | 49.355(2.111) | 123.95(4.54) | 0.023(0.001) | 1(0) |
| RAMP | 12.158(1.617) | 36.403(6.463) | 10.1(2.928) | 0.001(0) | 0.607(0.124) |

Table 3. Performance comparison under different 𝜎.

| Method | l₂-norm | l₁-norm | NZ | FPR | TPR |
| --- | --- | --- | --- | --- | --- |
| 𝜎=1 | | | | | |
| --- | --- | --- | --- | --- | --- |
| HCIM-LL1 | 0.834(0.265) | 3.312(0.922) | 40.36(5.586) | 0.025(0.004) | 1(0) |
| HCIM-LL12 | 0.88(0.226) | 3.79(0.775) | 51.23(5.756) | 0.033(0.005) | 1(0) |
| LLA-LSP | 1.014(0.726) | 3.559(1.73) | 45.13(5.858) | 0.029(0.005) | 0.998(0.016) |
| Lasso | 4.031(0.943) | 12.25(2.838) | 53.98(11.462) | 0.036(0.009) | 0.959(0.054) |
| Alasso | 4.776(0.353) | 9.864(0.956) | 8.17(0.378) | 0(0) | 0.892(0.019) |
| Elastic Net | 3.498(0.984) | 11.107(2.869) | 55.3(11.657) | 0.037(0.009) | 0.973(0.048) |
| hierNet | 7.798(0.54) | 24.522(2.926) | 70.36(11.875) | 0.049(0.009) | 0.884(0.022) |
| FAMILY.12 | 7.925(0.589) | 45.826(3.797) | 80.49(4.301) | 0.056(0.003) | 0.998(0.016) |
| RAMP | 7.55(1.048) | 18.162(3.808) | 7.46(1.259) | 0.001(0.001) | 0.738(0.109) |
| 𝜎 = 1.5 | | | | | |
| HCIM-LL1 | 1.188(0.37) | 4.239(1.29) | 31.65(4.848) | 0.018(0.004) | 1(0) |
| HCIM-LL12 | 1.339(0.308) | 7.14(1.336) | 75.08(5.733) | 0.052(0.005) | 1(0) |
| LLA-LSP | 2.337(1.471) | 8.613(3.654) | 63.83(6.249) | 0.043(0.005) | 0.984(0.039) |
| Lasso | 4.72(0.636) | 15.946(3.009) | 56.43(15.017) | 0.038(0.012) | 0.917(0.048) |
| Alasso | 4.892(0.308) | 10.237(0.882) | 8.04(0.243) | 0(0) | 0.888(0.011) |
| Elastic Net | 4.241(0.847) | 14.43(2.792) | 58.48(13.447) | 0.039(0.011) | 0.948(0.056) |
| hierNet | 8.091(0.634) | 26.371(3.103) | 72.73(10.179) | 0.051(0.008) | 0.876(0.036) |
| FAMILY.12 | 7.947(0.558) | 46.35(3.622) | 81.73(4.729) | 0.057(0.004) | 0.997(0.019) |
| RAMP | 7.766(1.436) | 19.132(5.486) | 7.21(1.838) | 0.001(0.001) | 0.711(0.167) |
| 𝜎=2 | | | | | |
| HCIM-LL1 | 1.633(0.413) | 6.475(1.581) | 38.49(5.38) | 0.023(0.004) | 1(0) |
| HCIM-LL12 | 1.618(0.464) | 7.622(1.883) | 57.58(5.578) | 0.038(0.004) | 1(0) |
| LLA-LSP | 3.067(1.464) | 12.576(3.939) | 73.67(5.503) | 0.051(0.004) | 0.973(0.05) |
| Lasso | 4.865(0.688) | 17.259(3.438) | 56(16.914) | 0.038(0.013) | 0.906(0.04) |
| Alasso | 5.059(0.385) | 10.826(1.124) | 8.13(0.485) | 0(0) | 0.886(0.019) |
| Elastic Net | 4.757(0.646) | 16.871(3.701) | 54.72(17.018) | 0.037(0.013) | 0.918(0.049) |
| hierNet | 8.377(0.75) | 27.845(3.65) | 71.21(9.828) | 0.05(0.008) | 0.876(0.036) |
| FAMILY.12 | 8.138(0.513) | 48.076(3.254) | 83.41(4.376) | 0.059(0.003) | 0.996(0.022) |
| RAMP | 8.124(1.454) | 20.326(5.396) | 6.91(1.798) | 0.001(0.001) | 0.682(0.175) |
| 𝜎 = 2.5 | | | | | |
| HCIM-LL1 | 2.073(0.672) | 6.609(2.175) | 26.07(4.418) | 0.013(0.003) | 1(0) |
| HCIM-LL12 | 2.766(1.254) | 12.001(6.064) | 50.92(8.115) | 0.033(0.006) | 0.999(0.011) |
| LLA-LSP | 4.265(0.978) | 17.846(2.86) | 79.74(4.902) | 0.056(0.004) | 0.956(0.061) |
| Lasso | 5.363(0.596) | 20.009(4.377) | 51.76(16.952) | 0.035(0.013) | 0.893(0.022) |
| Alasso | 5.12(0.621) | 11.281(2.007) | 8.53(0.87) | 0(0.001) | 0.878(0.034) |
| Elastic Net | 5.057(0.608) | 18.981(3.823) | 55.02(17.425) | 0.037(0.014) | 0.91(0.044) |
| hierNet | 8.516(0.816) | 33.833(4.452) | 98.95(9.046) | 0.072(0.007) | 0.878(0.034) |
| FAMILY.12 | 8.311(0.642) | 49.267(3.894) | 83.74(4.009) | 0.059(0.003) | 0.99(0.036) |
| RAMP | 8.546(1.734) | 21.931(6.512) | 6.67(2.025) | 0.001(0.001) | 0.643(0.195) |

Tables 1 to 3 summarize the mean and standard deviations for each metric. The results indicate that our proposed methods, HCIM-LL1 and HCIM-LL12, consistently outperform other methods, particularly in terms of achieving a higher TPR and lower l2-norm error across different dimensions. Notably, the performance advantage of HCIM-LL12 becomes more pronounced in the higher-dimensional scenario with p = 100, particularly when multicollinearity is present among the interaction terms. In Scenario 2, where interaction effects are not related to X1, our methods still achieve competitive performance in both model selection and coefficient estimation, and this performance is sustained even as the noise level increases (Table 3).

![Figure 1](figures/Figure_1.png)


Figure 1. The l1 estimation errors for each non-zero coefficient under Scenario 1 and Scenario 2. (a) Scenario 1(a), (b) Scenario 2(a), (c) Scenario 1(b) and (d) Scenario 2(b).


![Figure 2](figures/Figure_2.png)


Figure 2. Performance of varying σ in Scenario 1(a). (a) the l1 estimation errors for each non-zero coefficient under σ = 1.5, (b) the l1 estimation errors for each non-zero coefficient under σ = 2, (c) the l1 estimation errors for each non-zero coefficient under σ = 2.5, and (d) the l2 estimation errors under different σ.

To further visualize the results, Figures 1 and 2 display the l1 errors of each method for non-zero parameters and l2 errors as a function of the noise level. Our methods consistently demonstrate the smallest estimation errors across all interaction terms. Particularly, for the highly correlated X1 variable and the interaction term X1X2, HCIM-LL12 shows significantly lower estimation error compared to other methods. Even as the noise level increases, the errors of our methods remain asymptotically small, demonstrating their robustness and consistent validity in a wide range of scenarios.

The above construction creates a local block of highly correlated predictors around X1, while keeping the remaining covariates nearly independent. Specifically, X1 is strongly correlated with X2, moderately correlated with X3, and only weakly correlated with X4, …, X7, whereas other pairs of covariates are almost uncorrelated. When the strongly correlated main effect X1 enters interaction terms, the design matrix is close to singular and it becomes difficult to disentangle the individual contributions of variables within the correlated group. As seen in Figures 1 and 2, classical penalized estimators such as the lasso and elastic net exhibit larger and more variable errors for the coefficients of the correlated main effects (X2-X5) and their interactions with X1, reflecting the instability caused by high collinearity. By contrast, the proposed HCIM–LL1 and HCIM–LL12 explicitly incorporate the dependence structure through a Laplacian smoothing penalty on the main effects, which links highly correlated predictors and encourages similar coefficients within a cluster. This sharing of information within correlated groups leads to smaller and more stable errors for the correlated terms across all noise levels. In Scenario 2, where the correlation is less tightly aligned with the interaction structure, the performance gap between methods becomes smaller, but the proposed procedures still provide robust estimation of the correlated main effect X1 and reliable selection of its interactions.

## 5 Empirical analysis

In this section, we apply the proposed method to a protein microarray dataset for analyzing Alzheimer’s disease (AD)(https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE29676). The data contains 350 samples, each with a Mini-Mental State Examination (MMSE) score29 ranging from 2 to 24, serving as the response variable. The dataset also includes 9,486 unique human proteins as independent variables. Existing diagnostic methods for Alzheimer’s disease often lack sufficient accuracy,30 and antigenic changes in the human body have been suggested as potential diagnostic markers. This study aims to explore how AD affects antigen levels, identify reliable biomarkers, and detect possible interactions between them, ultimately aiming to develop an accurate blood test for AD diagnosis.

![Figure 3](figures/Figure_3.png)


Figure 3. Antigens selected by Lasso with corresponding values. Red lines: antigens with estimates below 0.05; blue lines: antigens with estimates above 0.05. Top three antigens: CTRB1, ULBP1, GATA3.

Given the large number of protein sequences and the limited subset that realistically serves as diagnostic markers, we first screen for antigens highly correlated with MMSE scores. We use the Lasso method for initial screening and estimation of the corresponding values. Figure 3 shows the selected antigens: red lines represent antigens with estimates below 0.05, and blue lines indicate estimates above 0.05. Since most antigens cluster in the 0−0.05 range, we select 29 antigens with estimates greater than 0.05 to include as main effects in our model. We then compare the performance of nine methods: Lasso, Alasso, Elastic Net, hierNet, FAMILY.12, RAMP, LLA-LSP, HCIM-LL1, and HCIM-LL12. The data is standardized for analysis.

Table 4. Performance of the methods in protein microarray dataset.

| Methods | Prediction error | Number of main effects | Number of interactions |
| --- | --- | --- | --- |
| HCIM-LL1 | 0.147 | 25 | 75 |
| HCIM-LL12 | 0.137 | 28 | 81 |
| LLA-LSP | 0.149 | 11 | 158 |
| Lasso | 0.153 | 24 | 76 |
| Alasso | 0.210 | 18 | 20 |
| Elastic Net | 0.177 | 23 | 47 |
| hierNet | 0.58 | 27 | 3 |
| FAMILY.12 | 0.229 | 29 | 3 |
| RAMP | 0.393 | 12 | 3 |

Table 4 presents the number of selected antigens, the number of interactions, and the prediction errors for each method. Our proposed methods achieve the lowest prediction error across all methods. We find that methods with lower errors, such as Lasso, LLA-LSP, and our proposed approaches, select more interactions. Notably, our methods produce significantly lower prediction errors compared to others. The higher number of selected interactions, compared to the main effects, suggests that interactions play a more significant role in the dependent variable’s variation.

Several proteins are consistently selected as main effects by all methods, while others are repeatedly identified as interaction variables by methods with lower prediction errors. Notable proteins include ENTPD1, MAP3K8, ULBP1, CTRB1, and GATA3 as main effects, and KLF3, NUDT2, and C1orf63 as interaction variables. These proteins have known associations with Alzheimer’s disease. For example, ENTPD1 mutations have been identified in neurodegenerative diseases,31 MAP3K8 is significantly elevated in AD patients,32 GATA3 mRNA levels are reduced in AD patients,33 and mutations in the NUDT2 gene are linked to neurodevelopmental delays and cognitive impairment.34 These findings highlight their potential as diagnostic markers for AD and warrant further investigation.

## 6 Summary

In this article, we propose methods named HCIM-LL1 and HCIM-LL12 that combine LLA and LSP with l1 or l1 + l2 penalties for variable selection and parameter estimation in complex linear highly correlated interaction models with highly correlated interaction terms. These methods are designed to address the challenges of distinguishing between main effects and interaction effects, while effectively managing variables with intricate correlation structures. This makes them well-suited for tackling multifactorial interactions in biological contexts, such as gene regulation studies. By leveraging the theoretical framework of folded concave penalization, the algorithm incorporates the Laplacian smoothing penalty to manage variable correlations effectively. Our theoretical analysis shows that, under certain conditions, the algorithm converges to an oracle solution and possesses strong theoretical guarantees.

The simulation studies demonstrate that our proposed methods achieve lower prediction errors and higher true positive rates compared to existing techniques, especially in scenarios involving a large number of variables and multicollinearity.

In practical applications, we apply the methods to analyze the impact of protein levels on Alzheimer’s disease and identify potentially significant main and interaction effects with minimal prediction error. This successful application highlights the potential of our methods in biological research, especially for complex diseases where interactions play a significant role.

While the current methods show promising results, there are several avenues for future research. First, enhancing the computational efficiency of targeting the LSP term could further optimize the performance, especially for large-scale datasets where computational complexity remains a challenge. Second, the extension of these methods to more complex interaction models, such as those involving nonlinear interaction terms, represents a natural progression. Nonlinear interactions are prevalent in many biological systems, including gene regulatory networks and protein–protein interactions, and adapting the current framework to handle such complexities would broaden the applicability of these methods. Additionally, investigating the robustness of the proposed methods in the presence of noisy or incomplete data could further enhance their utility in real-world applications, where data quality is often a concern. Finally, applying these methods to other domains, such as environmental studies or epidemiology, could reveal new insights into multifactorial phenomena in diverse fields.

## ORCID iD

Yuehan Yang https://orcid.org/0000-0001-8321-6859

## Funding

The authors disclosed receipt of the following financial support for the research, authorship, and/or publication of this article: This work was supported by the National Natural Science Foundation of China (Grant Nos. 12371276, 12371281); the Emerging Interdisciplinary Project, the Fundamental Research Funds, and the Disciplinary Funds in Central University of Finance and Economics.

## Declaration of conflicting interests

The authors declared no potential conflicts of interest with respect to the research, authorship, and/or publication of this article.

## Supplemental material

Supplemental material for this article is available online.

## References

1. Gosik K, Sun L, Chinchilli VM, et al. An ultrahigh-dimensional mapping model of high-order epistatic networks for complex traits. Curr Genomics 2018; 19: 384–394.

2. Li D, Kong Y, Fan Y, et al. High-dimensional interaction detection with false sign rate control. J Bus Econ Stat 2022; 40: 1234–1245.

3. Tibshirani R. Regression shrinkage and selection via the lasso. J R Stat Soc: Ser B 1996; 58: 267–288.

4. Bach F, Jenatton R, Mairal J, et al. Optimization with sparsity-inducing penalties. Founda Trends® Mach Learn 2012; 4: 1–106.

5. Bien J, Taylor J and Tibshirani R. A lasso for hierarchical interactions. Ann Stat 2013; 41: 1111.

6. Radchenko P and James GM. Variable selection using adaptive nonlinear interaction structures in high dimensions. J Am Stat Assoc 2010; 105: 1541–1553.

7. Hao N and Zhang HH. Interaction screening for ultrahigh-dimensional data. J Am Stat Assoc 2014; 109: 1285–1301.

8. Hao N, Feng Y and Zhang HH. Model selection for high-dimensional quadratic regression via regularization. J Am Stat Assoc 2018; 113: 615–625.

9. Lim M and Hastie T. Learning interactions via hierarchical group-lasso regularization. J Comput Graph Stat 2015; 24: 627–654.

10. Lu H and Yu G. Reluctant interaction modeling in generalized linear models. arXiv preprint arXiv:2401.08159, 2024.

11. Wang C, Chen H and Jiang B. Hiqr: an efficient algorithm for high-dimensional quadratic regression with penalties. Comput Stat Data Anal 2024; 192: 107904.

12. Haris A, Witten D and Simon N. Convex modeling of interactions with strong heredity. J Comput Graph Stat 2016; 25: 981–1004.

13. Cordell HJ. Detecting gene–gene interactions that underlie human diseases. Nat Rev Genet 2009; 10: 392–404.

14. Mackay TF. Epistasis and quantitative traits: using model organisms to study gene–gene interactions. Nat Rev Genet 2014; 15: 22–33.

15. Pandey KN. Genetic and epigenetic mechanisms regulating blood pressure and kidney dysfunction. Hypertension 2024; 81(7): 1424–1437.

16. Tomaszewski M, Morris AP, Howson JM, et al. Kidney omics in hypertension: from statistical associations to biological mechanisms and clinical applications. Kidney Int 2022; 102: 492–505.

17. Fan J, Fan YY and Barut E. Adaptive robust variable selection. Ann Stat 2014; 42: 324–351.

18. Fan J and Li R. Variable selection via nonconcave penalized likelihood and its oracle properties. J Am Stat Assoc 2001; 96: 1348–1360.

19. Zou H and Hastie T. Regularization and variable selection via the elastic net. J R Stat Soc: Ser B 2005; 67: 301–320.

20. Chung F. Spectral graph theory. Providence, RI: American Mathematical Soc; CBMS Regional Conference Series in Mathematics, 1997.

21. Huang J, Ma S, Li H, et al. The sparse Laplacian shrinkage estimator for high-dimensional regression. Ann Stat 2011; 39: 2021–2046.

22. Xia S, Yang Y and Yang H. Sparse laplacian shrinkage with the graphical Lasso estimator for regression problems. Test 2022; 31(1): 255–277.

23. Bickel PJ, Ritov Y and Tsybakov AB. Simultaneous analysis of Lasso and Dantzig selector. Ann Stat 2009; 37: 1705–1732.

24. van de Geer S and Bühlmann P. On the conditions used to prove oracle results for the Lasso. Electron J Stat 2009; 3: 1360–1392.

25. Negahban S, Ravikumar P, Wainwright MJ, et al. A unified framework for high-dimensional analysis of m-estimators with decomposable regularizers. Stat Sci 2012; 27(4): 538–557.

26. Fan J, Xue L and Zou H. Strong oracle optimality of folded concave penalized estimation. Ann Stat 2014b; 42: 819–849.

27. Zou H. The adaptive lasso and its oracle properties. J Am Stat Assoc 2006; 101: 1418–1429.

28. Chen X and Yang Y. Local linear approximation with Laplacian smoothing penalty and application in biology. Stat Methods Med Res 2023; 32: 1145–1158.

29. Mungas D. In-office mental status testing: a practical guide. Geriatrics 1991; 46(7): 54–63,66.

30. Nagele E, Han M, DeMarshall C, et al. Diagnosis of Alzheimer’s disease based on disease-specific autoantibody profiles in human sera. PLoS ONE 2011; 6: e23112.

31. Mamelona J, Crapoulet N and Marrero A. A new case of spastic paraplegia type 64 due to a missense mutation in the entpd1 gene. Hum Genome Variat 2019; 6: 5.

32. Wang S, Qaisar U, Yin X, et al. Gene expression profiling in Alzheimer’s disease brain microvessels. J Alzheimers Dis 2012; 31: 193–205.

33. Neshan M, Malakouti SK, Kamalzadeh L, et al. Alterations in T-cell transcription factors and cytokine gene expression in late-onset alzheimer’s disease. J Alzheimers Dis 2022; 85: 645–665.

34. Ehtewish H, Mesleh A, Ponirakis G, et al. Profiling the autoantibody repertoire reveals autoantibodies associated with mild cognitive impairment and dementia. Front Neurol 2023; 14: 1256745.

## Supplementary Material

Supplementary Material for “An effective method for modeling highly correlated interaction models with applications in Alzheimer’s disease analysis”

## 1 Additional results

To investigate the sensitivity of TPR and FPR to the sparsity level, we conducted additional experiments under Scenario 1(a). We first fixed the number of nonzero interaction terms at four and varied the number of nonzero main effects among {5, 10, 15, 20}. We then fixed five main effects to be nonzero and varied the number of active interaction terms among {4, 8, 12, 16}.

Table 1: Performance with different numbers of nonzero main effects

| Method | l₂-norm | l₁-norm | NZ | FPR | TPR |
| --- | --- | --- | --- | --- | --- |
| Number of nonzero main effects = 5 | | | | | |
| --- | --- | --- | --- | --- | --- |
| HCIM-LL1 | 0.834(0.265) | 3.312(0.922) | 40.360(5.586) | 0.025(0.004) | 1.000(0.000) |
| HCIM-LL12 | 0.880(0.226) | 3.790(0.775) | 51.230(5.756) | 0.033(0.005) | 1.000(0.000) |
| Number of nonzero main effects = 10 | | | | | |
| HCIM-LL1 | 1.015(0.297) | 3.382(1.043) | 21.780(4.052) | 0.006(0.003) | 1.000(0.000) |
| HCIM-LL12 | 1.068(0.330) | 3.189(1.054) | 18.580(2.865) | 0.004(0.002) | 1.000(0.000) |
| Number of nonzero main effects = 15 | | | | | |
| HCIM-LL1 | 1.477(0.867) | 5.343(4.174) | 24.100(5.467) | 0.004(0.004) | 0.999(0.011) |
| HCIM-LL12 | 1.225(0.337) | 4.784(1.318) | 32.240(3.804) | 0.011(0.003) | 1.000(0.000) |
| Number of nonzero main effects = 20 | | | | | |
| HCIM-LL1 | 2.048(0.545) | 8.166(2.322) | 33.200(2.807) | 0.007(0.002) | 1.000(0.000) |
| HCIM-LL12 | 1.038(0.290) | 4.370(1.183) | 37.550(4.540) | 0.011(0.004) | 1.000(0.000) |

Table 2: Performance with different numbers of nonzero interaction effects

| Method | l₂-norm | l₁-norm | NZ | FPR | TPR |
| --- | --- | --- | --- | --- | --- |
| Number of nonzero interaction effects = 4 | | | | | |
| --- | --- | --- | --- | --- | --- |
| HCIM-LL1 | 0.834(0.265) | 3.312(0.922) | 40.360(5.586) | 0.025(0.004) | 1.000(0.000) |
| HCIM-LL12 | 0.880(0.226) | 3.790(0.775) | 51.230(5.756) | 0.033(0.005) | 1.000(0.000) |
| Number of nonzero interaction effects = 8 | | | | | |
| HCIM-LL1 | 2.763(2.480) | 12.508(13.074) | 49.390(16.312) | 0.029(0.013) | 0.988(0.037) |
| HCIM-LL12 | 1.425(0.535) | 7.000(2.305) | 70.720(6.621) | 0.046(0.005) | 1.000(0.000) |
| Number of nonzero interaction effects = 12 | | | | | |
| HCIM-LL1 | 11.394(3.497) | 56.749(22.713) | 59.320(14.167) | 0.036(0.012) | 0.820(0.102) |
| HCIM-LL12 | 9.838(3.344) | 46.153(20.958) | 53.420(13.713) | 0.031(0.012) | 0.859(0.109) |
| Number of nonzero interaction effects = 16 | | | | | |
| HCIM-LL1 | 16.618(3.020) | 103.888(22.931) | 88.470(5.078) | 0.059(0.005) | 0.709(0.152) |
| HCIM-LL12 | 16.126(2.839) | 102.093(21.083) | 96.400(5.946) | 0.064(0.006) | 0.744(0.119) |

![Supplementary Figure 1](figures/Supplementary_Figure_1.png)


Figure 1: TPR and FPR versus the number of nonzero main and interaction effects

The results are summarized in Tables 1–2. For the main effects, the TPR remains essentially equal to 1 for both HCIM-LL1 and HCIM-LL12 across all configurations with increasing nonzero main effects, while the FPR stays at a low level. The TPR and FPR curves in Figure 1 are nearly flat, indicating that the selection performance for main effects is not particularly sensitive to the exact number of active main-effect coefficients. In contrast, when we increase the number of nonzero interaction effects, the TPR and FPR exhibit more noticeable changes, especially for larger numbers of active interactions. As shown in Table 2, both methods maintain TPR values close to 1 and low FPR when the number of active interactions is small. However, as the number of nonzero interactions grows, the TPR decreases and the corresponding plots in Figure 1 clearly illustrate that the TPR curves gradually decline. Overall, the TPR and FPR of the proposed methods are insensitive to the number of nonzero main effects, whereas they become more affected when the number of nonzero interaction effects grows large. For moderate sparsity levels, both TPR and FPR remain stable, and the relative performance of HCIM-LL1 and HCIM-LL12 is preserved.

Table 3: Main-effect and interaction-effect performance under Scenarios 1 and 2

| Method | l₂-norm | l₁-norm | NZ | FPR | TPR |
| --- | --- | --- | --- | --- | --- |
| Scenario 1(a): Main effects | | | | | |
| --- | --- | --- | --- | --- | --- |
| HCIM-LL1 | 0.367(0.097) | 1.186(0.333) | 18.030(2.791) | 0.290(0.062) | 1.000(0.000) |
| HCIM-LL12 | 0.546(0.254) | 1.289(0.546) | 14.300(2.695) | 0.207(0.060) | 1.000(0.000) |
| LLA-LSP | 0.813(0.777) | 1.581(1.463) | 6.280(1.092) | 0.029(0.025) | 0.996(0.028) |
| Scenario 1(a): Interaction effects | | | | | |
| HCIM-LL1 | 0.740(0.273) | 2.126(0.769) | 22.330(5.332) | 0.015(0.004) | 1.000(0.000) |
| HCIM-LL12 | 0.661(0.161) | 2.501(0.530) | 36.930(5.659) | 0.027(0.005) | 1.000(0.000) |
| LLA-LSP | 0.503(0.193) | 1.978(0.603) | 38.850(5.880) | 0.029(0.005) | 1.000(0.000) |
| Scenario 1(b): Main effects | | | | | |
| HCIM-LL1 | 0.667(0.186) | 1.379(0.423) | 5.000(0.000) | 0.000(0.000) | 1.000(0.000) |
| HCIM-LL12 | 0.242(0.103) | 0.561(0.228) | 9.760(2.165) | 0.106(0.048) | 1.000(0.000) |
| LLA-LSP | 2.555(1.451) | 4.830(2.700) | 5.180(0.500) | 0.007(0.011) | 0.972(0.070) |
| Scenario 1(b): Interaction effects | | | | | |
| HCIM-LL1 | 0.737(0.159) | 1.413(0.315) | 4.260(0.525) | 0.000(0.000) | 1.000(0.000) |
| HCIM-LL12 | 0.481(0.127) | 1.045(0.263) | 11.210(2.815) | 0.006(0.002) | 1.000(0.000) |
| LLA-LSP | 0.226(0.092) | 0.403(0.169) | 5.240(1.787) | 0.001(0.001) | 1.000(0.000) |
| Scenario 2(a): Main effects | | | | | |
| HCIM-LL1 | 0.325(0.121) | 0.725(0.261) | 9.350(1.833) | 0.097(0.041) | 1.000(0.000) |
| HCIM-LL12 | 0.367(0.124) | 1.171(0.385) | 21.960(4.686) | 0.377(0.104) | 1.000(0.000) |
| LLA-LSP | 0.813(0.861) | 1.597(1.637) | 6.580(1.232) | 0.036(0.027) | 0.996(0.028) |
| Scenario 2(a): Interaction effects | | | | | |
| HCIM-LL1 | 0.925(0.286) | 2.632(0.816) | 22.960(4.690) | 0.016(0.004) | 1.000(0.000) |
| HCIM-LL12 | 1.028(0.292) | 4.805(0.974) | 64.790(5.328) | 0.050(0.004) | 1.000(0.000) |
| LLA-LSP | 0.478(0.154) | 1.909(0.548) | 37.140(5.848) | 0.027(0.005) | 1.000(0.000) |
| Scenario 2(b): Main effects | | | | | |
| HCIM-LL1 | 0.416(0.169) | 0.810(0.335) | 5.190(0.465) | 0.004(0.010) | 1.000(0.000) |
| HCIM-LL12 | 0.445(0.146) | 1.421(0.409) | 20.020(3.629) | 0.334(0.081) | 1.000(0.000) |
| LLA-LSP | 2.565(1.453) | 4.860(2.711) | 5.180(0.593) | 0.008(0.014) | 0.968(0.074) |
| Scenario 2(b): Interaction effects | | | | | |
| HCIM-LL1 | 0.656(0.165) | 1.414(0.397) | 8.140(1.949) | 0.003(0.002) | 1.000(0.000) |
| HCIM-LL12 | 0.883(0.188) | 2.535(0.567) | 22.510(3.658) | 0.015(0.003) | 1.000(0.000) |
| LLA-LSP | 0.239(0.081) | 0.435(0.166) | 5.640(2.204) | 0.001(0.002) | 1.000(0.000) |

Table 4: Main-effect and interaction-effect performance under different σ

| Method | l₂-norm | l₁-norm | NZ | FPR | TPR |
| --- | --- | --- | --- | --- | --- |
| σ = 1.5: Main effects | | | | | |
| --- | --- | --- | --- | --- | --- |
| HCIM-LL1 | 0.487(0.175) | 1.044(0.383) | 8.170(1.652) | 0.070(0.037) | 1.000(0.000) |
| HCIM-LL12 | 0.431(0.188) | 1.135(0.393) | 15.930(2.772) | 0.243(0.062) | 1.000(0.000) |
| LLA-LSP | 2.065(1.575) | 4.028(2.966) | 7.370(1.383) | 0.056(0.031) | 0.972(0.070) |
| σ = 1.5: Interaction effects | | | | | |
| HCIM-LL1 | 1.070(0.367) | 3.194(1.089) | 23.480(4.405) | 0.016(0.004) | 1.000(0.000) |
| HCIM-LL12 | 1.257(0.294) | 6.005(1.174) | 59.150(5.334) | 0.045(0.004) | 1.000(0.000) |
| LLA-LSP | 0.899(0.279) | 4.585(1.118) | 56.460(6.422) | 0.043(0.005) | 1.000(0.000) |
| σ = 2: Main effects | | | | | |
| HCIM-LL1 | 0.791(0.183) | 2.784(0.770) | 20.670(3.423) | 0.348(0.076) | 1.000(0.000) |
| HCIM-LL12 | 0.884(0.348) | 2.219(0.759) | 14.450(2.380) | 0.210(0.053) | 1.000(0.000) |
| LLA-LSP | 2.649(1.684) | 5.232(3.289) | 7.860(1.670) | 0.069(0.037) | 0.952(0.090) |
| σ = 2: Interaction effects | | | | | |
| HCIM-LL1 | 1.414(0.422) | 3.692(1.154) | 17.820(4.274) | 0.011(0.004) | 1.000(0.000) |
| HCIM-LL12 | 1.322(0.425) | 5.402(1.508) | 43.130(5.241) | 0.032(0.004) | 1.000(0.000) |
| LLA-LSP | 1.281(0.258) | 7.344(1.304) | 65.810(5.255) | 0.051(0.004) | 1.000(0.000) |
| σ = 2.5: Main effects | | | | | |
| HCIM-LL1 | 0.802(0.370) | 1.621(0.691) | 7.160(1.354) | 0.048(0.030) | 1.000(0.000) |
| HCIM-LL12 | 1.626(0.944) | 4.316(2.806) | 15.370(2.733) | 0.231(0.061) | 0.998(0.020) |
| LLA-LSP | 3.865(1.174) | 7.697(2.387) | 8.030(2.072) | 0.076(0.045) | 0.920(0.110) |
| σ = 2.5: Interaction effects | | | | | |
| HCIM-LL1 | 1.885(0.648) | 4.988(1.803) | 18.910(4.200) | 0.012(0.003) | 1.000(0.000) |
| HCIM-LL12 | 2.194(0.934) | 7.685(3.485) | 35.550(6.908) | 0.026(0.006) | 1.000(0.000) |
| LLA-LSP | 1.661(0.286) | 10.149(1.443) | 71.710(5.141) | 0.055(0.004) | 1.000(0.000) |

To further investigate whether the Laplacian smoothing regularization affects main and interaction effects differently, we separately evaluate the performance for these two groups of coefficients. Specifically, for all scenarios, we report the performance for main effects and interaction effects in Tables 3 - 4. Across all scenarios, the proposed HCIM-LL1 and HCIM-LL12 methods achieve a much larger reduction in estimation error for the main effects than for the interaction effects when compared with LLA-LSP. The TPRs for both main and interaction effects are essentially 1, indicating that true signals are consistently recovered. The main difference lies in the trade-off between FPR and estimation error: HCIM-LL1 and HCIM-LL12 allow slightly higher FPR for the main effects but lead to substantially smaller l2 and l1 errors. A similar pattern is observed under different noise levels σ, where the main-effect l2 and l1 errors of HCIM-LL1 and HCIM-LL12 are consistently and substantially smaller, whereas the interaction-effect errors remain comparable across the methods. These results indicate that the Laplacian smoothing regularization has a more pronounced impact on improving the estimation accuracy of the main effects, while the interaction effects already exhibit very good performance for all methods and show relatively smaller differences.

## 2 Proofs

Proof of Proposition 1. For a penalty function with a Laplacian smoothing penalty, the optimal estimate of the objective function can be obtained for j ∈ {1, . . . , p} such that the partial derivative of βj is 0. That is, the following equation holds:

$$-X\_j^T(Y - X\hat{\beta} - W\gamma) + \lambda\_1 \operatorname{sign}(\hat{\beta}\_j) + \lambda\_2 \sum\_{k \ne j} |a\_{kj}|(\hat{\beta}\_j - s\_{kj}\hat{\beta}\_k) = 0$$

Then,

$$X\_j^T(Y - X\hat{\beta} - W\gamma) = \lambda\_1 \operatorname{sign}(\hat{\beta}\_j) + \lambda\_2 \sum\_{k \ne j} |a\_{kj}|\hat{\beta}\_j - \lambda\_2 \sum\_{k \ne j} a\_{kj}\hat{\beta}\_k$$

For j ≠ j′, since sign(β̂j) = sign(β̂j′), we get similar equation, thus:

\(\operatorname{sign}(\hat{\beta}\_j) = \operatorname{sign}(\hat{\beta}\_{j'})\)

$$(X\_j - X\_{j'})^T(Y - X\hat{\beta} - W\gamma) = \lambda\_2 \sum\_{k \ne j,j'} |a\_{kj}|(\hat{\beta}\_j - \hat{\beta}\_{j'}) - \lambda\_2 a\_{jj'}(\hat{\beta}\_j - \hat{\beta}\_{j'})$$

(1)

We change the above equation by separating the parts containing Xj and X′j, and the left-hand side of the equation can be written as:

$$(X\_j - X\_{j'})^T(Y - X\hat{\beta} - W\gamma) = (X\_j - X\_{j'})^T z\_{jj'} - (1 + X\_j^T X\_{j'})(\hat{\beta}\_j - \hat{\beta}\_{j'})$$

where zjj′ = y − ∑k≠j,j′ Xkβk − Wγ is the partial residual sum of Xj and X′j. Then we have,

\(z\_{jj'} = y - \sum\_{k \ne j,j'} X\_k\beta\_k - W\gamma\)

$$|\hat{\beta}\_j - \hat{\beta}\_{j'}| = \frac{|(X\_j - X\_{j'})^T z\_{jj'}|}{|1 + X\_j^T X\_{j'} + \lambda\_2(\sum\_{k \ne j,j'} |a\_{kj}| + a\_{jj'})|}$$

For the solution of elastic net β̂en, we have

$$-X\_j^T(Y - X\hat{\beta}^{\mathrm{en}} - W\gamma) + \lambda\_1 \operatorname{sign}(\hat{\beta}^{\mathrm{en}}\_j) + \lambda\_2 \hat{\beta}^{\mathrm{en}}\_j = 0$$

and

$$(X\_j - X\_{j'})^T(Y - X\hat{\beta}^{\mathrm{en}} - W\gamma) = \lambda\_2(\hat{\beta}^{\mathrm{en}}\_j - \hat{\beta}^{\mathrm{en}}\_{j'})$$

Combining (1), we have

$$|\hat{\beta}^{\mathrm{en}}\_j-\hat{\beta}^{\mathrm{en}}\_{j'}|=\frac{|(X\_j-X\_{j'})^T z^{\mathrm{en}}\_{jj'}|}{1+X\_j^T X\_{j'}+\lambda\_2}$$

completing the proof.

Proof of Theorem 1. Consider the fold concave penalized problem, which for this paper is the SCAD penalty, which satisfies P′λ1(t) ≥ λ1 for t ∈ (0, λ1] and P′λ1(t) = 0 for t ∈ [aλ1, ∞). Under Assumption 1, if we set λ1 ≥ 4√qλlasso/κ, we have ∥β̂lasso − β∥max ≤ λ1. We first prove that the algorithm initialized by Lasso finds β̂oracle after one iteration under the event ζ1 = {∥β̂lasso − β∥max ≤ λ1} ∩ {∇Scℓ(β̂oracle)max < λ1}. Suppose the minimal signal strength of β satisfied that ∥βS∥min > (a + 1)λ1, and under the event {∥β̂lasso − β∥max ≤ λ1}, we have |β̂lasso\_j| ≤ ∥β̂lasso − β∥max ≤ λ1 for j ∈ Sc, and |β̂lasso\_j| ≥ ∥βS∥min − ∥β̂lasso − β∥max > aλ1 for j ∈ S.

\(P'\_{\lambda\_1}(t)\ge \lambda\_1 \text{ for } t\in(0,\lambda\_1] \text{ and } P'\_{\lambda\_1}(t)=0 \text{ for } t\in[a\lambda\_1,\infty)\)

\(\lambda\_1\ge 4\sqrt{q}\lambda\_{\mathrm{lasso}}/\kappa,\ \text{we have }\|\hat{\beta}^{\mathrm{lasso}}-\beta\|\_{\max}\le \lambda\_1\)

\(\zeta\_1=\{\|\hat{\beta}^{\mathrm{lasso}}-\beta\|\_{\max}\le \lambda\_1\}\cap\{\nabla\_{S^c}\ell(\hat{\beta}^{\mathrm{oracle}})\_{\max}<\lambda\_1\}\)

\(\|\beta\_S\|\_{\min}>(a+1)\lambda\_1\)

\(\{\|\hat{\beta}^{\mathrm{lasso}}-\beta\|\_{\max}\le \lambda\_1\},\ \text{we have }|\hat{\beta}^{\mathrm{lasso}}\_j|\le \|\hat{\beta}^{\mathrm{lasso}}-\beta\|\_{\max}\le \lambda\_1 \text{ for } j\in S^c\)

\(|\hat{\beta}^{\mathrm{lasso}}\_j|\ge \|\beta\_S\|\_{\min}-\|\hat{\beta}^{\mathrm{lasso}}-\beta\|\_{\max}>a\lambda\_1 \text{ for } j\in S\)

\(\{\|\nabla\_{S^c}\ell\_n(\hat{\beta}^{\mathrm{oracle}})\|\_{\max}<\lambda\_1\}\)

We now show that β̂oracle is the unique global solution under the additional condition {∥∇Scℓn(β̂oracle)∥max < λ1}. Recall the oracle estimator:

$$\hat{\beta}^{\mathrm{oracle}}=(\hat{\beta}^{\mathrm{oracle}}\_S,0)=\arg\min\_{\beta:\beta\_{S^c}=0}\ell\_n(\beta)$$

By convexity of the loss function, we have

$$\begin{aligned}\ell\_n(\beta)&\ge \ell\_n(\hat{\beta}^{\mathrm{oracle}})+\sum\_j \nabla\_j\ell\_n(\hat{\beta}^{\mathrm{oracle}})(\beta\_j-\hat{\beta}^{\mathrm{oracle}}\_j)\\&=\ell\_n(\hat{\beta}^{\mathrm{oracle}})+\sum\_{j\in S^c}\nabla\_j\ell\_n(\hat{\beta}^{\mathrm{oracle}})(\beta\_j-\hat{\beta}^{\mathrm{oracle}}\_j)\end{aligned}$$

With P′λ1(|β̂lasso\_j|) ≥ λ1 for j ∈ Sc and P′λ1(|β̂lasso\_j|) = 0 for j ∈ S, we have

\(P'\_{\lambda\_1}(|\hat{\beta}^{\mathrm{lasso}}\_j|) \ge \lambda\_1 \text{ for } j \in S^c \text{ and } P'\_{\lambda\_1}(|\hat{\beta}^{\mathrm{lasso}}\_j|) = 0 \text{ for } j \in S\)

$$\begin{aligned}
&\{\ell\_n(\beta)+\sum\_{j\in S^c}P'\_{\lambda}(|\hat{\beta}^{\mathrm{lasso}}\_j|)|\beta\_j|\}-\{\ell\_n(\hat{\beta}^{\mathrm{oracle}})+\sum\_{j\in S^c}P'\_{\lambda}(|\hat{\beta}^{\mathrm{lasso}}\_j|)|\hat{\beta}^{\mathrm{oracle}}\_j|\}\\
&=\{\ell(\beta)-\ell(\hat{\beta}^{\mathrm{oracle}})\}+\sum\_{j\in S^c}P'\_{\lambda}(|\hat{\beta}^{\mathrm{lasso}}\_j|)(|\beta\_j|-|\hat{\beta}^{\mathrm{oracle}}\_j|)\\
&=\{\ell(\beta)-\ell(\hat{\beta}^{\mathrm{oracle}})\}+\sum\_{j\in S^c}P'\_{\lambda}(|\hat{\beta}^{\mathrm{lasso}}\_j|)|\beta\_j|\\
&\ge \sum\_{j\in S^c}\{P'\_{\lambda}(|\hat{\beta}^{\mathrm{lasso}}\_j|)-\nabla\_j\ell\_n(\hat{\beta}^{\mathrm{oracle}})\cdot\operatorname{sign}(\beta\_j)\}\cdot|\beta\_j|\\
&\ge \sum\_{j\in S^c}\{\lambda\_1-\nabla\_j\ell\_n(\hat{\beta}^{\mathrm{oracle}})\cdot\operatorname{sign}(\beta\_j)\}\cdot|\beta\_j|\\
&\ge 0
\end{aligned}$$

The strict inequality holds unless βj = 0, ∀j ∈ Sc, This together with the uniqueness of the solution concludes that β̂oracle is the unique solution. We have proved that with probability at least 1 − δ0 − δ1, the algorithm initialized by βlasso finds βoracle after one iteration, where

$$\delta\_0 = \Pr(\|\hat{\beta}^{\mathrm{lasso}} - \beta\|\_{\max} > \lambda\_1),$$

$$\delta\_1 = \Pr(\|\nabla\_{S^c}\ell\_n(\hat{\beta}^{\mathrm{oracle}})\|\_{\max} \ge \lambda\_1).$$

and

We now prove that if β̂oracle is obtained, the algorithm will find β̂oracle in the next iteration under the event {∥β̂Soracle∥min > aλ1}. Since β̂Scoracle = 0 and P′λ(|β̂joracle|) = 0 for j ∈ S, we have P′λ(|β̂joracle| = 0) ≥ λ1 for j ∈ Sc and P′λ(|β̂joracle|) = 0 for j ∈ S and |β̂joracle| > aλ1. We can follow the proof above to show that under the event ζ2 = {∥∇Scℓ(β̂oracle)∥max < λ1} ∩ {∥β̂Soracle∥min > aλ1}, the algorithm initialized by β̂lasso converges to β̂oracle after two iterations with probability at least 1 − δ0 − δ1 − δ2, where

\(\hat{\beta}^{\mathrm{oracle}}\_{S^c} = 0\)

\(P'\_{\lambda}(|\hat{\beta}^{\mathrm{oracle}}\_j|) = 0\)

\(\{\|\hat{\beta}^{\mathrm{oracle}}\_S\|\_{\min} > a\lambda\_1\}\)

\(P'\_{\lambda}(|\hat{\beta}^{\mathrm{oracle}}\_j| = 0) \ge \lambda\_1\)

\(P'\_{\lambda}(|\hat{\beta}^{\mathrm{oracle}}\_j|) = 0\)

\(|\hat{\beta}^{\mathrm{oracle}}\_j| > a\lambda\_1\)

\(\zeta\_2 = \{\|\nabla\_{S^c}\ell(\hat{\beta}^{\mathrm{oracle}})\|\_{\max} < \lambda\_1\} \cap \{\|\hat{\beta}^{\mathrm{oracle}}\_S\|\_{\min} > a\lambda\_1\}\)

$$\delta\_2 = \Pr(\|\hat{\beta}^{\mathrm{oracle}}\_S\|\_{\min} \le a\lambda\_1).$$

We represent penalty ∑1≤j<j′≤p |ajj′|(βj − sjj′βj′)2 by the Laplacian matrix L of the undirected graph βTLβ = ∑1≤j<j′≤p |ajj′|(βj − sjj′βj′)2. Since y = Xsβs + ε, we have ∇Scℓ(β̂oracle) = 1/n XTS(I − XS(XTSXS + λ2LS)−1XTS)ε. By the Chernoff bound, we have

\(\sum\_{1\le j<j'\le p}|a\_{jj'}|(\beta\_j-s\_{jj'}\beta\_{j'})^2\)

\(\beta^T L\beta = \sum\_{1\le j<j'\le p}|a\_{jj'}|(\beta\_j-s\_{jj'}\beta\_{j'})^2\)

\(\nabla\_{S^c}\ell(\hat{\beta}^{\mathrm{oracle}}) = \frac{1}{n}X\_S^T(I-X\_S(X\_S^T X\_S+\lambda\_2L\_S)^{-1}X\_S^T)\varepsilon\)

$$\begin{aligned}\delta\_1 &= \Pr(\nabla\_{S^c}\ell(\hat{\beta}^{\mathrm{oracle}})\_{\max} > \lambda\_1)\\ &\le \sum\_{j\in S}\Pr(|X'\_j(I-X\_S(X\_S^TX\_S+\lambda\_2L\_S)^{-1}X\_S^T)\varepsilon| > n\lambda\_1)\\ &\le 2\sum\_{j\in S^c}\exp\left(\frac{-n^2\lambda\_1^2}{2\sigma^2\cdot X\_j^T(I-X\_S(X\_S^TX\_S+\lambda\_2L\_S)^{-1}X\_S^T)^2}\right)\end{aligned}$$

Set

$$M = \max \|X\_j^T(I-X\_S(X\_S^TX\_S+\lambda\_2L\_S)^{-1}X\_S^T)\|\_{l\_2}^2,$$

we have

$$\delta\_1 \le 2(p-q)\cdot \exp\left(-\frac{n^2\lambda\_1^2}{2M\sigma^2}\right)$$

Since we have

$$\hat{\beta}^{\mathrm{oracle}}\_S = \beta\_S + (X'\_SX\_S+\lambda\_2L\_S)^{-1}X'\_S\varepsilon,$$

$$\min\{\hat{\beta}^{\mathrm{oracle}}\_S\} = \|\beta\_S + (X'\_SX\_S+\lambda\_2L\_S)^{-1}X'\_S\varepsilon\|\_{\min} \ge \min\{\beta\_S\}-(X'\_SX\_S+\lambda\_2L\_S)^{-1}X'\_S\varepsilon\_{\max}.$$

By the Chernoff bound, we have

$$\begin{aligned}\delta\_2 &= \Pr(\min\{\hat{\beta}^{\mathrm{oracle}}\_S\}\leqslant \lambda\_1)\\ &\leqslant \Pr(\|(X\_S^T X\_S+\lambda\_2 L\_S)^{-1}X\_S^T\varepsilon\|\_{\max}\geqslant \|\beta\_S\|\_{\min}-\lambda\_1)\\ &\leqslant 2\sum\_{j=1}^{q}\exp\left(-\frac{(\|\beta\_S\|\_{\min}-\lambda\_1)^2}{2\sigma^2\|(X\_S^T X\_S+\lambda\_2 L\_S)^{-1}X\_S^T\|\_2^2}\right)\\ &\leqslant 2q\exp\left(-\frac{(\|\beta\_S\|\_{\min}-\lambda\_1)^2}{2\sigma^2\lambda\_{\max}}\right),\end{aligned}$$

where λmax = max{XS diag(XTSXS + λ2LS)−2 XST}, we complete the proof.

\(\lambda\_{\max}=\max\{X\_S\operatorname{diag}(X\_S^T X\_S+\lambda\_2 L\_S)^{-2}X\_S^T\}\)

Proof of Theorem 2. Based on Theorem 1, we use zero to initialize the solution we have λ1 = λlasso and

$$\lambda\_1=\lambda\_{\mathrm{lasso}}$$

$$P(\|\hat{\beta}^{\mathrm{oracle}}-\beta\|\_2^2\geqslant \delta)\leqslant o(\exp(-n\delta^2))$$

Consider the oracle solution of γ, such as

$$\hat{\gamma}^{\mathrm{oracle}}=\arg\min\left\{\frac{\|y-X\beta-W\gamma\|\_2^2}{2n}+\lambda\_1\sum\_j w|\beta\_j|+\frac{1}{2}\lambda\_2\sum\_{1\le j<j'\le p}|a\_{jj'}|(\beta\_j-s\_{jj'}\beta\_j)^2+\lambda\_3\sum\_k(|\gamma\_k|)\right\}$$

For the above oracle lasso solution, we have that, under the Assumption 1, the following inequality holds with exponential probability too. Set λ3 = 4σ√log p(p − 1)/2/n, we have

\(\lambda\_3=4\sigma\sqrt{\log p(p-1)/2/n}\)

$$\|\hat{\gamma}^{\mathrm{oracle}}-\gamma\|\_2\leqslant \frac{8\sigma}{\kappa\_2}\sqrt{\frac{q\_1\log p(p-1)/2}{n}}$$

and

$$P(\|\hat{\gamma}^{\mathrm{oracle}}-\gamma\|\_2^2\geqslant \delta)\leqslant o(\exp(-n\delta^2))$$

where q1 denotes the number of the relevant covariates of interactions and p(p − 1)/2 denotes the dimension of interactions. We omit the proof of the above result and refer the readers to Negahban et al. (2012).

## References

Negahban, S., Ravikumar, P., Wainwright, M. J., and Yu, B. (2012). A unified framework for high-dimensional analysis of m-estimators with decomposable regularizers. Statistical Science, 27(4):1348–1356.
